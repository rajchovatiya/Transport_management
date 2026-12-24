"use client";

import { formatINR, formatVehicleNumber } from "@tx/utils";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { findVehicle } from "@/lib/data";
import type { FleetVehicle } from "@/lib/carrier-data";

const INCLUDES = ["Loading", "Unloading", "Toll", "GST"];

export type QuoteDraft = {
  amount: number;
  includes: string[];
  transitDays: number;
  vehicleId?: string;
};

/** "Send a quote" form used from the chat and from Find loads. */
export function SendQuoteDialog({
  open,
  onClose,
  onSend,
  summary,
  suggested,
  vehicles,
}: {
  open: boolean;
  onClose: () => void;
  onSend: (quote: QuoteDraft) => void;
  /** Short trip summary shown at the top, e.g. "Rajkot → Delhi · 15 tonnes" */
  summary?: ReactNode;
  /** Pre-fills the price (e.g. customer's budget) */
  suggested?: number;
  /** Agency trucks to choose from (optional) */
  vehicles?: FleetVehicle[];
}) {
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("2");
  const [includes, setIncludes] = useState<string[]>(["Loading", "Toll"]);
  const [vehicleId, setVehicleId] = useState("");

  useEffect(() => {
    if (open) setAmount(suggested ? String(suggested) : "");
  }, [open, suggested]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!(value > 0)) return;
    onSend({
      amount: value,
      includes,
      transitDays: Math.max(1, Number(days) || 1),
      vehicleId: vehicleId || undefined,
    });
  }

  return (
    <Dialog open={open} onClose={onClose} title="Send a quote">
      <form onSubmit={submit} className="grid gap-4">
        {summary ? (
          <div className="rounded-2xl bg-canvas p-3 text-sm text-ink-soft">{summary}</div>
        ) : null}
        <Field
          label="Final price for the full truck"
          htmlFor="quote-amount"
          hint={suggested ? `Customer's budget: ${formatINR(suggested)}` : undefined}
        >
          <Input
            id="quote-amount"
            inputMode="numeric"
            placeholder="e.g. 30000"
            icon={<span className="text-base font-semibold">₹</span>}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-ink">Price includes</legend>
          <div className="grid grid-cols-2 gap-2">
            {INCLUDES.map((item) => (
              <label
                key={item}
                className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5"
              >
                <input
                  type="checkbox"
                  className="size-5 accent-brand-600"
                  checked={includes.includes(item)}
                  onChange={(e) =>
                    setIncludes((list) =>
                      e.target.checked ? [...list, item] : list.filter((x) => x !== item),
                    )
                  }
                />
                {item}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Reaches in (days)" htmlFor="quote-days">
            <Input
              id="quote-days"
              inputMode="numeric"
              value={days}
              onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
          {vehicles?.length ? (
            <Field label="Which truck?" htmlFor="quote-vehicle" optional>
              <Select
                id="quote-vehicle"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
              >
                <option value="">Decide later</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {formatVehicleNumber(v.number)} · {findVehicle(v.typeCode)?.short}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>
        <Button type="submit" size="lg" full disabled={!(Number(amount) > 0)}>
          Send quote
        </Button>
        <p className="text-center text-xs text-ink-muted">
          The customer sees it at once. A quote is valid for 48 hours.
        </p>
      </form>
    </Dialog>
  );
}
