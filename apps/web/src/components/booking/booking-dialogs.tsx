"use client";

import { formatVehicleNumber } from "@tx/utils";
import { Camera, Star } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@tx/ui/button";
import { Dialog } from "@tx/ui/dialog";
import { ChoiceCard, Field, Input, Select, Textarea } from "@tx/ui/field";
import { Notice } from "@tx/ui/misc";
import { cn } from "@/lib/cn";
import { findVehicle } from "@/lib/data";
import { AGENCY_VEHICLES, driverForVehicle } from "@/lib/carrier-data";
import { REVIEW_TAGS } from "@/lib/account-data";

type Base = { open: boolean; onClose: () => void };

function Actions({
  onClose,
  submit,
  disabled,
  danger,
}: {
  onClose: () => void;
  submit: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <div className="mt-5 grid gap-2 sm:grid-cols-2">
      <Button variant="outline" onClick={onClose}>
        Not now
      </Button>
      <Button type="submit" variant={danger ? "danger" : "primary"} disabled={disabled}>
        {submit}
      </Button>
    </div>
  );
}

/** S-61: pick a free truck; its driver comes with it. */
export function AssignDialog({
  open,
  onClose,
  onAssign,
}: Base & { onAssign: (vehicle: string, label: string, driver: string) => void }) {
  const free = AGENCY_VEHICLES.filter((v) => v.status === "free");
  const [vehicleId, setVehicleId] = useState(free[0]?.id ?? "");
  const vehicle = free.find((v) => v.id === vehicleId);
  const driver = vehicle ? driverForVehicle(vehicle.id) : undefined;
  return (
    <Dialog open={open} onClose={onClose} title="Assign truck & driver">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (vehicle)
            onAssign(
              vehicle.number,
              `${findVehicle(vehicle.typeCode)?.short} ${vehicle.body.toLowerCase()}`,
              driver?.name ?? "Driver",
            );
        }}
        className="grid gap-4"
      >
        <Field label="Truck" htmlFor="assign-truck" hint="Only free trucks are shown.">
          <Select
            id="assign-truck"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            {free.map((v) => (
              <option key={v.id} value={v.id}>
                {formatVehicleNumber(v.number)} · {findVehicle(v.typeCode)?.short} · {v.body} ·{" "}
                {v.location}
              </option>
            ))}
          </Select>
        </Field>
        <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">
          Driver:{" "}
          <span className="font-semibold text-ink">
            {driver?.name ?? "No driver on this truck"}
          </span>
          {driver ? ` · ${driver.phoneMasked}` : ""}
        </p>
        <p className="text-sm text-ink-muted">
          The customer gets the truck number and driver name on WhatsApp.
        </p>
        <Actions onClose={onClose} submit="Assign" disabled={!vehicle} />
      </form>
    </Dialog>
  );
}

/** S-64: e-way bill number (12 digits) and validity. */
export function EwayDialog({
  open,
  onClose,
  onSave,
}: Base & { onSave: (number: string, validTill: string) => void }) {
  const [number, setNumber] = useState("");
  const [validTill, setValidTill] = useState("");
  const digits = number.replace(/\D/g, "");
  const ok = digits.length === 12 && Boolean(validTill);
  return (
    <Dialog open={open} onClose={onClose} title="Add e-way bill">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onSave(digits.replace(/(\d{4})(\d{4})(\d{4})/, "$1 $2 $3"), validTill);
        }}
        className="grid gap-4"
      >
        <Field
          label="E-way bill number"
          htmlFor="eway-no"
          hint="12 digits, from the e-way bill portal."
        >
          <Input
            id="eway-no"
            inputMode="numeric"
            maxLength={14}
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="3410 5528 9012"
          />
        </Field>
        <Field label="Valid till" htmlFor="eway-valid">
          <Input
            id="eway-valid"
            type="date"
            value={validTill}
            onChange={(e) => setValidTill(e.target.value)}
          />
        </Field>
        <p className="text-sm text-ink-muted">
          Needed for goods worth more than ₹50,000. Checking with the government portal comes in
          Phase 2.
        </p>
        <Actions onClose={onClose} submit="Save" disabled={!ok} />
      </form>
    </Dialog>
  );
}

/** S-63: proof of delivery photo (signed LR). Uses the phone camera when available. */
export function PodDialog({ open, onClose, onSave }: Base & { onSave: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return (
    <Dialog open={open} onClose={onClose} title="Delivery photo">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (url) onSave();
        }}
      >
        <p className="text-ink-soft">
          Take a clear photo of the lorry receipt signed by the receiver.
        </p>
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-6 text-center hover:border-brand-400">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen photo
            <img
              src={url}
              alt="Delivery photo preview"
              className="max-h-56 rounded-xl object-contain"
            />
          ) : (
            <>
              <Camera className="size-10 text-brand-600" aria-hidden />
              <span className="font-semibold text-brand-700">Take photo or choose file</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size <= 10_000_000) setUrl(URL.createObjectURL(file));
            }}
          />
        </label>
        <Actions onClose={onClose} submit="Mark delivered" disabled={!url} />
      </form>
    </Dialog>
  );
}

const CANCEL_REASONS: Record<"customer" | "transporter", string[]> = {
  customer: ["Plans changed", "Found another truck", "Truck is late", "Price changed", "Other"],
  transporter: [
    "Truck broke down",
    "Driver not available",
    "Customer not reachable",
    "Goods not ready",
    "Other",
  ],
};

/** S-65: cancel with a reason (affects ranking for no-shows). */
export function CancelDialog({
  open,
  onClose,
  onCancel,
  side,
}: Base & { side: "customer" | "transporter"; onCancel: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  const [other, setOther] = useState("");
  const final = reason === "Other" ? other.trim() : reason;
  return (
    <Dialog open={open} onClose={onClose} title="Cancel this booking?">
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (final) onCancel(final);
        }}
      >
        <p className="text-ink-soft">
          Please tell us why. The {side === "customer" ? "transporter" : "customer"} is told at
          once. Frequent last-minute cancellations lower your ranking.
        </p>
        <div role="radiogroup" className="mt-4 grid gap-2">
          {CANCEL_REASONS[side].map((r) => (
            <ChoiceCard
              key={r}
              checked={reason === r}
              onSelect={() => setReason(r)}
              title={r}
              className="py-3"
            />
          ))}
        </div>
        {reason === "Other" ? (
          <Field label="Reason" htmlFor="cancel-other" className="mt-3">
            <Input id="cancel-other" value={other} onChange={(e) => setOther(e.target.value)} />
          </Field>
        ) : null}
        <Actions onClose={onClose} submit="Cancel booking" disabled={!final} danger />
      </form>
    </Dialog>
  );
}

/** Accessible 1–5 star picker (radio group). */
export function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const words = ["", "Very bad", "Bad", "OK", "Good", "Excellent"];
  return (
    <div>
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}, ${words[n]}`}
            onClick={() => onChange(n)}
            className="rounded-lg p-1 hover:bg-amber-50"
          >
            <Star
              className={cn("size-9", n <= value ? "fill-accent text-accent" : "text-slate-300")}
              aria-hidden
            />
          </button>
        ))}
      </div>
      <p className="mt-1 h-5 text-sm font-medium text-ink-soft">{words[value]}</p>
    </div>
  );
}

/** S-67: review after a completed booking. */
export function ReviewDialog({
  open,
  onClose,
  onSave,
  carrierName,
}: Base & { carrierName: string; onSave: (rating: number, tags: string[], text: string) => void }) {
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [text, setText] = useState("");
  return (
    <Dialog open={open} onClose={onClose} title={`Rate ${carrierName}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (rating) onSave(rating, tags, text.trim());
        }}
      >
        <StarPicker value={rating} onChange={setRating} />
        <p className="mt-4 mb-2 text-sm font-semibold text-ink">What went well?</p>
        <div className="flex flex-wrap gap-2">
          {REVIEW_TAGS.map((t) => {
            const on = tags.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTags((list) => (on ? list.filter((x) => x !== t) : [...list, t]))}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium",
                  on
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-line text-ink-soft hover:border-brand-300",
                )}
              >
                {on ? "✓ " : ""}
                {t}
              </button>
            );
          })}
        </div>
        <Field label="Your review" htmlFor="review-text" optional className="mt-4">
          <Textarea
            id="review-text"
            maxLength={500}
            placeholder="What should other customers know?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Field>
        <p className="mt-2 text-xs text-ink-muted">
          Shown on their public profile with your business name. Only customers with a real booking
          can review.
        </p>
        <Actions onClose={onClose} submit="Post review" disabled={!rating} />
      </form>
    </Dialog>
  );
}

const DISPUTE_TYPES = [
  "Goods damaged or missing",
  "Truck very late",
  "Asked for extra money",
  "Payment not received",
  "Other problem",
];

/** S-66: open a dispute. The platform mediates; it does not decide liability. */
export function DisputeDialog({
  open,
  onClose,
  onSave,
}: Base & { onSave: (type: string, text: string) => void }) {
  const [type, setType] = useState("");
  const [text, setText] = useState("");
  return (
    <Dialog open={open} onClose={onClose} title="Report a problem">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (type && text.trim().length >= 10) onSave(type, text.trim());
        }}
      >
        <div role="radiogroup" className="grid gap-2">
          {DISPUTE_TYPES.map((t) => (
            <ChoiceCard
              key={t}
              checked={type === t}
              onSelect={() => setType(t)}
              title={t}
              className="py-3"
            />
          ))}
        </div>
        <Field
          label="What happened?"
          htmlFor="dispute-text"
          className="mt-4"
          hint="At least 10 characters. Add dates, amounts and names."
        >
          <Textarea id="dispute-text" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Notice tone="info" className="mt-4">
          Our team talks to both sides and helps you settle it. Photos can be added in the next step
          (coming with file uploads).
        </Notice>
        <Actions
          onClose={onClose}
          submit="Send to support"
          disabled={!type || text.trim().length < 10}
        />
      </form>
    </Dialog>
  );
}
