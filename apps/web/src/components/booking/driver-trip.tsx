"use client";

import { formatDate, formatINR, formatVehicleNumber, formatWeight } from "@tx/utils";
import { CircleCheck, MapPin, Navigation, PackageSearch, Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RoleGate } from "@/components/app/role-gate";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Notice, PageHeader } from "@tx/ui/misc";
import {
  ACTIVE_TRIP_NUMBER,
  BOOKING_STEPS,
  STATUS_LABEL,
  findBooking,
  nextStep,
  stepIndex,
  type BookingRecord,
} from "@/lib/booking-data";
import { PodDialog } from "./booking-dialogs";

const mapsUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

/** S-76: one big button for the next step, made for a phone in a truck cabin. */
export function DriverTrip() {
  const initial = findBooking(ACTIVE_TRIP_NUMBER);
  return (
    <RoleGate allow={["driver"]} title="Current trip">
      {initial ? <Trip initial={initial} /> : null}
    </RoleGate>
  );
}

function Trip({ initial }: { initial: BookingRecord }) {
  const [b, setB] = useState(initial);
  const [podOpen, setPodOpen] = useState(false);
  const next = nextStep(b.status);
  const done = b.status === "delivered";
  const goingTo = stepIndex(b.status) < stepIndex("loaded") ? "pickup" : "drop";
  const address = goingTo === "pickup" ? b.pickupAddress : b.dropAddress;

  function mark() {
    if (!next) return;
    if (next.key === "delivered") return setPodOpen(true);
    const note = next.key === "loaded" ? "LR RK/2026/0062 created" : undefined;
    setB((x) => ({
      ...x,
      status: next.key,
      lrNumber: next.key === "loaded" ? "RK/2026/0062" : x.lrNumber,
      events: { ...x.events, [next.key]: { at: new Date().toISOString(), note } },
    }));
  }

  return (
    <>
      <PageHeader
        title="Current trip"
        description={`Booking ${b.number} · ${b.customer}`}
        action={
          <Badge tone={done ? "success" : "brand"} className="px-3 py-1.5 text-sm">
            {STATUS_LABEL[b.status]}
          </Badge>
        }
      />

      <div className="mx-auto max-w-xl space-y-5">
        <Card className="p-5">
          <RouteLine stops={[b.from, b.to]} size="lg" />
          <p className="mt-2 text-ink-soft">
            Pickup {formatDate(b.pickupDate)} · {b.description} · {formatWeight(b.weightKg)} ·{" "}
            {b.packages} packages
          </p>
          <p className="mt-1 text-ink-soft">
            {b.vehicleNumber ? formatVehicleNumber(b.vehicleNumber) : ""} · Freight{" "}
            {formatINR(b.agreedAmount)}
          </p>
        </Card>

        {done ? (
          <Notice tone="success" icon={<CircleCheck />} title="Trip complete. Well done!">
            The customer got the delivery photo. Find a load for your next trip so the truck does
            not wait empty.
          </Notice>
        ) : (
          <Card className="p-5">
            <p className="text-sm font-semibold text-ink-muted">Going to {goingTo}</p>
            <p className="mt-1 flex items-start gap-2 text-lg font-semibold text-ink">
              <MapPin className="mt-1 size-5 shrink-0 text-brand-600" aria-hidden /> {address}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <ButtonLink
                href={mapsUrl(address)}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="lg"
              >
                <Navigation /> Directions
              </ButtonLink>
              <Button
                variant="outline"
                size="lg"
                disabled
                title="Calls work when bookings go live (M5)"
              >
                <Phone /> Call {goingTo === "pickup" ? "customer" : "receiver"}
              </Button>
            </div>
          </Card>
        )}

        {next ? (
          <div>
            <Button size="lg" full className="h-16 text-lg" onClick={mark}>
              <CircleCheck className="size-6" /> {next.action}
            </Button>
            <p className="mt-2 text-center text-sm text-ink-muted">
              Tap when it is done.{" "}
              {next.key === "delivered"
                ? "You will take a photo of the signed LR."
                : "The customer and your agency get a message."}
            </p>
          </div>
        ) : (
          <ButtonLink href="/find-loads" size="lg" full className="h-14">
            <PackageSearch /> Find my next load
          </ButtonLink>
        )}

        <Card className="p-5">
          <p className="text-sm font-semibold text-ink-muted">Steps</p>
          <ol className="mt-3 space-y-2">
            {BOOKING_STEPS.map((s, i) => {
              const reached = i <= stepIndex(b.status);
              return (
                <li key={s.key} className="flex items-center gap-3">
                  <span
                    className={
                      reached
                        ? "flex size-6 items-center justify-center rounded-full bg-brand-600 text-white"
                        : "flex size-6 items-center justify-center rounded-full border-2 border-slate-200 text-xs font-bold text-ink-muted"
                    }
                  >
                    {reached ? <CircleCheck className="size-4" aria-hidden /> : i + 1}
                  </span>
                  <span className={reached ? "font-medium text-ink" : "text-ink-muted"}>
                    {s.label}
                    <span className="sr-only">{reached ? " (done)" : " (not yet)"}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <Link
            href={`/bookings/${b.number}`}
            className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline"
          >
            Full booking details
          </Link>
        </Card>
      </div>

      <PodDialog
        open={podOpen}
        onClose={() => setPodOpen(false)}
        onSave={() => {
          setB((x) => ({
            ...x,
            status: "delivered",
            podUploaded: true,
            events: {
              ...x.events,
              delivered: { at: new Date().toISOString(), note: "Delivery photo uploaded" },
            },
          }));
          setPodOpen(false);
        }}
      />
    </>
  );
}
