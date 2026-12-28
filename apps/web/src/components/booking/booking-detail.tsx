"use client";

import { formatDate, formatINR, formatVehicleNumber, formatWeight } from "@tx/utils";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  FileText,
  Flag,
  Printer,
  Star,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { RoleGate } from "@/components/app/role-gate";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Field, Textarea } from "@tx/ui/field";
import { Avatar, Notice, PageHeader } from "@tx/ui/misc";
import { cn } from "@/lib/cn";
import {
  STATUS_LABEL,
  STATUS_TONE,
  canCancel,
  nextStep,
  rolesForBooking,
  type BookingRecord,
  type StepKey,
} from "@/lib/booking-data";
import {
  AssignDialog,
  CancelDialog,
  DisputeDialog,
  EwayDialog,
  PodDialog,
  ReviewDialog,
} from "./booking-dialogs";
import { BookingTimeline } from "./timeline";

type DialogName = "assign" | "eway" | "pod" | "cancel" | "review" | "dispute" | null;

const DISPUTE_STEPS = [
  { key: "open", label: "Reported" },
  { key: "review", label: "Support is talking to both sides" },
  { key: "resolved", label: "Settled" },
] as const;

export function BookingDetail({ initial }: { initial: BookingRecord }) {
  return (
    <RoleGate allow={rolesForBooking(initial)} title={`Booking ${initial.number}`}>
      <BookingBody initial={initial} />
    </RoleGate>
  );
}

/** Customer-facing words for "what is happening now". */
function customerStatusText(b: BookingRecord): string {
  switch (b.status) {
    case "confirmed":
      return `Waiting for ${b.carrier.name} to assign a truck. You will get the truck number and driver name on WhatsApp.`;
    case "assigned":
      return `Truck ${b.vehicleNumber ? formatVehicleNumber(b.vehicleNumber) : ""} will reach your pickup on ${formatDate(b.pickupDate, { withYear: false })}.`;
    case "at-pickup":
      return "The truck is at your pickup point. Pay the advance only after you see the truck.";
    case "loaded":
      return "Goods are loaded. The lorry receipt (LR) is ready.";
    case "on-the-way":
      return `Your goods are on the way. ${b.lastUpdate ? `Last update: ${b.lastUpdate.toLowerCase()}.` : ""}`;
    case "reached":
      return "The truck has reached the drop point. Check the goods before signing the LR.";
    case "delivered":
      return b.review
        ? "Delivered. Thank you for your review."
        : "Delivered. How was the trip? Your review helps other customers.";
    case "cancelled":
      return "This booking was cancelled.";
  }
}

function BookingBody({ initial }: { initial: BookingRecord }) {
  const { role } = useRole();
  const side = role === "customer" ? "customer" : "transporter";
  const [b, setB] = useState(initial);
  const [dialog, setDialog] = useState<DialogName>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const next = nextStep(b.status);
  const balance = b.agreedAmount - b.advancePaid;
  const cancelled = b.status === "cancelled";
  const now = () => new Date().toISOString();

  function mark(key: StepKey, note?: string, patch: Partial<BookingRecord> = {}) {
    setB((x) => ({
      ...x,
      ...patch,
      status: key,
      events: { ...x.events, [key]: { at: now(), note } },
    }));
    setToast(
      `Updated: ${STATUS_LABEL[key].toLowerCase()}. The ${side === "customer" ? "transporter" : "customer"} has been told.`,
    );
  }

  function advance() {
    if (!next) return;
    if (next.key === "assigned") return setDialog("assign");
    if (next.key === "delivered") return setDialog("pod");
    if (next.key === "loaded") {
      const lr =
        b.lrNumber ??
        `${b.carrier.name.slice(0, 2).toUpperCase()}/2026/${2050 + Math.floor(Math.random() * 40)}`;
      return mark("loaded", `LR ${lr} created`, { lrNumber: lr });
    }
    mark(next.key);
  }

  return (
    <>
      <PageHeader
        back={
          <Link
            href="/bookings"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> All bookings
          </Link>
        }
        title={`${b.from} → ${b.to}`}
        description={`Booking ${b.number} · Pickup ${formatDate(b.pickupDate)}${b.direct ? " · Added by transporter" : ""}`}
        action={
          <Badge tone={STATUS_TONE[b.status]} className="px-3 py-1.5 text-sm">
            {cancelled ? <XCircle aria-hidden /> : <Truck aria-hidden />} {STATUS_LABEL[b.status]}
          </Badge>
        }
      />

      {toast ? (
        <Notice tone="success" icon={<CircleCheck />} className="mb-5" title={toast} />
      ) : null}

      {b.cancel ? (
        <Notice
          tone="warning"
          icon={<XCircle />}
          className="mb-5"
          title={`Cancelled by the ${b.cancel.by}`}
        >
          Reason: {b.cancel.reason}. {formatDate(b.cancel.at)}.
          {side === "customer" ? (
            <>
              {" "}
              <Link
                href={`/search?from=${b.from}&to=${b.to}&weight=${b.weightKg}`}
                className="font-semibold underline"
              >
                Find another truck
              </Link>
            </>
          ) : null}
        </Notice>
      ) : null}

      {b.dispute ? (
        <Card className="mb-5 border-amber-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <CircleAlert className="size-5 text-warning" aria-hidden /> Problem reported:{" "}
              {b.dispute.type}
            </p>
            <span className="text-sm text-ink-muted">Ticket {b.dispute.id}</span>
          </div>
          <p className="mt-2 text-sm text-ink-soft">“{b.dispute.text}”</p>
          <ol className="mt-4 flex flex-wrap gap-2 text-sm">
            {DISPUTE_STEPS.map((d, i) => {
              const reached = DISPUTE_STEPS.findIndex((x) => x.key === b.dispute?.status) >= i;
              return (
                <li
                  key={d.key}
                  className={cn(
                    "rounded-full px-3 py-1 font-medium",
                    reached ? "bg-brand-600 text-white" : "bg-slate-100 text-ink-muted",
                  )}
                >
                  {i + 1}. {d.label}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-sm text-ink-muted">
            Our support team replies within 24 hours on WhatsApp and here.
          </p>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          {!cancelled ? (
            <Card className="p-5">
              <p className="text-sm font-semibold text-ink-muted">What to do now</p>
              {side === "transporter" ? (
                <>
                  <p className="mt-1 text-ink">
                    {next ? `Next step: ${next.label.toLowerCase()}.` : "Trip complete. Well done!"}
                    {next?.key === "delivered" ? " Upload a photo of the signed LR." : ""}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {next ? (
                      <Button size="lg" onClick={advance}>
                        <CircleCheck />{" "}
                        {next.key === "assigned"
                          ? "Assign truck & driver"
                          : `Mark: ${next.action.toLowerCase()}`}
                      </Button>
                    ) : null}
                    {!b.ewayBill && b.status !== "delivered" ? (
                      <Button variant="outline" size="lg" onClick={() => setDialog("eway")}>
                        <FileText /> Add e-way bill
                      </Button>
                    ) : null}
                    {b.lrNumber ? (
                      <ButtonLink href={`/bookings/${b.number}/lr`} variant="outline" size="lg">
                        <Printer /> Print LR
                      </ButtonLink>
                    ) : null}
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-1 text-ink">{customerStatusText(b)}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {b.status === "delivered" && !b.review ? (
                      <Button size="lg" onClick={() => setDialog("review")}>
                        <Star /> Rate this transporter
                      </Button>
                    ) : null}
                    {b.lrNumber ? (
                      <ButtonLink href={`/bookings/${b.number}/lr`} variant="outline" size="lg">
                        <FileText /> View LR
                      </ButtonLink>
                    ) : null}
                  </div>
                </>
              )}
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-sm">
                {canCancel(b.status, side) ? (
                  <button
                    type="button"
                    className="font-semibold text-danger hover:underline"
                    onClick={() => setDialog("cancel")}
                  >
                    Cancel booking
                  </button>
                ) : null}
                {!b.dispute ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 font-semibold text-ink-soft hover:underline"
                    onClick={() => setDialog("dispute")}
                  >
                    <Flag className="size-4" aria-hidden /> Report a problem
                  </button>
                ) : null}
              </div>
            </Card>
          ) : null}

          <Card>
            <CardHeader title="Trip progress" />
            <BookingTimeline booking={b} />
          </Card>

          <Card>
            <CardHeader title="Trip details" />
            <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <RouteLine stops={[b.from, b.to]} size="lg" />
              </div>
              <div>
                <p className="text-sm text-ink-muted">Pickup address</p>
                <p className="font-medium text-ink">{b.pickupAddress}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Drop address</p>
                <p className="font-medium text-ink">{b.dropAddress}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Goods</p>
                <p className="font-medium text-ink">
                  {b.goods} · {formatWeight(b.weightKg)} · {b.packages} packages
                </p>
                <p className="text-sm text-ink-soft">{b.description}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Truck</p>
                <p className="font-medium text-ink">
                  {b.vehicleNumber
                    ? `${formatVehicleNumber(b.vehicleNumber)} · ${b.vehicleLabel}`
                    : "Not assigned yet"}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Documents" />
            <ul className="divide-y divide-line">
              <li className="flex items-center gap-3 px-5 py-4">
                <FileText className="size-5 text-ink-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">Lorry receipt (LR)</p>
                  <p className="text-sm text-ink-muted">
                    {b.lrNumber ?? "Created when goods are loaded"}
                  </p>
                </div>
                {b.lrNumber ? (
                  <ButtonLink href={`/bookings/${b.number}/lr`} variant="ghost" size="sm">
                    Open
                  </ButtonLink>
                ) : (
                  <Badge tone="neutral">Pending</Badge>
                )}
              </li>
              <li className="flex items-center gap-3 px-5 py-4">
                <FileText className="size-5 text-ink-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">E-way bill</p>
                  <p className="text-sm text-ink-muted">
                    {b.ewayBill
                      ? `${b.ewayBill}${b.ewayValidTill ? ` · valid till ${formatDate(b.ewayValidTill)}` : ""}`
                      : "Not added"}
                  </p>
                </div>
                {!b.ewayBill && side === "transporter" && !cancelled ? (
                  <Button variant="ghost" size="sm" onClick={() => setDialog("eway")}>
                    Add
                  </Button>
                ) : null}
              </li>
              <li className="flex items-center gap-3 px-5 py-4">
                <FileText className="size-5 text-ink-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">Delivery photo (proof of delivery)</p>
                  <p className="text-sm text-ink-muted">
                    {b.podUploaded ? "Uploaded by the driver" : "Driver uploads after delivery"}
                  </p>
                </div>
                {b.podUploaded ? (
                  <Badge tone="success">Uploaded</Badge>
                ) : (
                  <Badge tone="neutral">Pending</Badge>
                )}
              </li>
            </ul>
          </Card>

          {b.review ? (
            <Card className="p-5">
              <p className="text-sm font-semibold text-ink-muted">Review by {b.customer}</p>
              <p
                className="mt-2 flex items-center gap-0.5"
                aria-label={`${b.review.rating} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={cn(
                      "size-5",
                      n <= b.review!.rating ? "fill-accent text-accent" : "text-slate-300",
                    )}
                    aria-hidden
                  />
                ))}
              </p>
              {b.review.tags.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {b.review.tags.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
              ) : null}
              {b.review.text ? <p className="mt-2 text-ink-soft">{b.review.text}</p> : null}
              {b.review.reply ? (
                <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">
                  <span className="font-semibold text-ink">Reply from {b.carrier.name}:</span>{" "}
                  {b.review.reply}
                </p>
              ) : side === "transporter" ? (
                <form
                  className="mt-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reply.trim()) return;
                    setB((x) =>
                      x.review ? { ...x, review: { ...x.review, reply: reply.trim() } } : x,
                    );
                    setReply("");
                  }}
                >
                  <Field label="Reply publicly" htmlFor="review-reply" optional>
                    <Textarea
                      id="review-reply"
                      maxLength={300}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      className="min-h-16"
                    />
                  </Field>
                  <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                    className="mt-2"
                    disabled={!reply.trim()}
                  >
                    Post reply
                  </Button>
                </form>
              ) : null}
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <p className="text-sm font-semibold text-ink-muted">Payment record</p>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Agreed price</dt>
                <dd className="tabular font-semibold text-ink">{formatINR(b.agreedAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Advance paid</dt>
                <dd className="tabular font-semibold text-success">− {formatINR(b.advancePaid)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-semibold text-ink">
                  {b.status === "delivered" ? "Balance" : "Balance at delivery"}
                </dt>
                <dd className="tabular text-lg font-bold text-ink">{formatINR(balance)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              {b.paymentBasis}. Payments are made directly to the transporter. We only keep this
              record for you.
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-sm font-semibold text-ink-muted">People on this trip</p>
            <ul className="mt-3 space-y-4">
              <li className="flex items-center gap-3">
                <Avatar name={b.carrier.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/t/${b.carrier.slug}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {b.carrier.name}
                  </Link>
                  <p className="text-sm text-ink-muted">Transporter</p>
                </div>
              </li>
              {b.driverName ? (
                <li className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-ink-soft">
                    <UserRound className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{b.driverName}</p>
                    <p className="text-sm text-ink-muted">Driver · {b.driverPhoneMasked}</p>
                  </div>
                </li>
              ) : null}
              <li className="flex items-center gap-3">
                <Avatar name={b.customer} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{b.customer}</p>
                  <p className="text-sm text-ink-muted">
                    Customer{side === "transporter" ? ` · ${b.customerPhoneMasked}` : ""}
                  </p>
                </div>
              </li>
            </ul>
            <p className="mt-4 text-xs text-ink-muted">
              When bookings go live (M5), people on this booking see each other&apos;s full number.
              Calling without showing numbers comes in Phase 2.
            </p>
          </Card>
        </aside>
      </div>

      <AssignDialog
        open={dialog === "assign"}
        onClose={() => setDialog(null)}
        onAssign={(vehicle, label, driver) => {
          mark("assigned", `${formatVehicleNumber(vehicle)} · ${driver}`, {
            vehicleNumber: vehicle,
            vehicleLabel: label,
            driverName: driver,
            driverPhoneMasked: "+91 98••• ••402",
          });
          setDialog(null);
        }}
      />
      <EwayDialog
        open={dialog === "eway"}
        onClose={() => setDialog(null)}
        onSave={(number, validTill) => {
          setB((x) => ({ ...x, ewayBill: number, ewayValidTill: validTill }));
          setToast("E-way bill added.");
          setDialog(null);
        }}
      />
      <PodDialog
        open={dialog === "pod"}
        onClose={() => setDialog(null)}
        onSave={() => {
          mark("delivered", "Delivery photo uploaded", { podUploaded: true });
          setDialog(null);
        }}
      />
      <CancelDialog
        open={dialog === "cancel"}
        side={side}
        onClose={() => setDialog(null)}
        onCancel={(reason) => {
          setB((x) => ({ ...x, status: "cancelled", cancel: { by: side, reason, at: now() } }));
          setToast(null);
          setDialog(null);
        }}
      />
      <ReviewDialog
        open={dialog === "review"}
        carrierName={b.carrier.name}
        onClose={() => setDialog(null)}
        onSave={(rating, tags, text) => {
          setB((x) => ({ ...x, review: { rating, tags, text, at: now() } }));
          setToast("Thank you! Your review is now on their profile.");
          setDialog(null);
        }}
      />
      <DisputeDialog
        open={dialog === "dispute"}
        onClose={() => setDialog(null)}
        onSave={(type, text) => {
          setB((x) => ({ ...x, dispute: { id: "D-0417", type, text, status: "open", at: now() } }));
          setToast("Problem reported. Ticket D-0417. Support replies within 24 hours.");
          setDialog(null);
        }}
      />
    </>
  );
}
