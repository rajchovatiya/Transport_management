"use client";

import { formatDate, formatINR, formatVehicleNumber, formatWeight } from "@tx/utils";
import { ClipboardList, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Notice, PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { STATUS_LABEL, STATUS_TONE, bookingsFor, type BookingRecord } from "@/lib/booking-data";

type Tab = "active" | "completed" | "cancelled";

const inTab = (b: BookingRecord, tab: Tab) =>
  tab === "completed"
    ? b.status === "delivered"
    : tab === "cancelled"
      ? b.status === "cancelled"
      : b.status !== "delivered" && b.status !== "cancelled";

export function BookingsList({ added }: { added?: string }) {
  const { role } = useRole();
  const list = bookingsFor(role);
  const [tab, setTab] = useState<Tab>("active");
  const shown = list.filter((b) => inTab(b, tab));
  const count = (t: Tab) => list.filter((b) => inTab(b, t)).length;
  const isCustomer = role === "customer";
  const needAction = isCustomer
    ? list.filter((b) => b.status === "delivered" && !b.review).length
    : list.filter((b) => b.status === "confirmed").length;

  return (
    <>
      <PageHeader
        title="Bookings"
        description={
          isCustomer
            ? "Every truck you booked, from confirmation to delivery."
            : "Every confirmed trip. Update the status so your customer knows where the goods are."
        }
        action={
          isCustomer ? (
            <ButtonLink href="/loads/new" size="lg">
              <Plus /> Post a load
            </ButtonLink>
          ) : (
            <ButtonLink href="/bookings/new" size="lg" variant="outline">
              <Plus /> Add a phone booking
            </ButtonLink>
          )
        }
      />

      {added ? (
        <Notice tone="success" className="mb-5" title={`Booking added for ${added}`}>
          In the real app it opens here with its own booking number. This preview keeps sample data
          only.
        </Notice>
      ) : null}

      {needAction > 0 ? (
        <Notice
          tone="info"
          icon={isCustomer ? <Star /> : <ClipboardList />}
          className="mb-5"
          title={
            isCustomer
              ? `${needAction} trip waiting for your review`
              : `${needAction} booking needs a truck`
          }
        >
          {isCustomer
            ? "Reviews help other customers pick good transporters."
            : "Assign a truck and driver so the customer gets the details on WhatsApp."}
        </Notice>
      ) : null}

      <Segmented
        label="Show bookings"
        value={tab}
        onChange={setTab}
        options={[
          { value: "active", label: "Active", count: count("active") },
          { value: "completed", label: "Completed", count: count("completed") },
          { value: "cancelled", label: "Cancelled", count: count("cancelled") },
        ]}
      />

      <div className="mt-5 space-y-4">
        {shown.map((b) => (
          <Card key={b.number} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={STATUS_TONE[b.status]}>{STATUS_LABEL[b.status]}</Badge>
                  <span className="text-sm text-ink-muted">{b.number}</span>
                </div>
                <Link href={`/bookings/${b.number}`} className="mt-2 block hover:underline">
                  <RouteLine stops={[b.from, b.to]} />
                </Link>
                <p className="mt-1.5 text-sm text-ink-soft">
                  Pickup {formatDate(b.pickupDate)} · {b.goods} · {formatWeight(b.weightKg)}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {isCustomer ? b.carrier.name : b.customer}
                  {b.vehicleNumber ? ` · ${formatVehicleNumber(b.vehicleNumber)}` : ""}
                  {b.driverName && role === "agency" ? ` · ${b.driverName}` : ""}
                </p>
              </div>
              <p className="tabular text-lg font-bold text-ink">{formatINR(b.agreedAmount)}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <ButtonLink
                href={`/bookings/${b.number}`}
                variant={b.status === "confirmed" && !isCustomer ? "primary" : "secondary"}
                size="sm"
              >
                {b.status === "confirmed" && !isCustomer
                  ? "Assign truck"
                  : b.status === "delivered" && isCustomer && !b.review
                    ? "Write review"
                    : "Open"}
              </ButtonLink>
              {b.lrNumber ? (
                <ButtonLink href={`/bookings/${b.number}/lr`} variant="ghost" size="sm">
                  LR {b.lrNumber}
                </ButtonLink>
              ) : null}
              {b.cancel ? (
                <span className="text-sm text-ink-muted">Reason: {b.cancel.reason}</span>
              ) : null}
            </div>
          </Card>
        ))}
        {shown.length === 0 ? (
          <EmptyState
            icon={<ClipboardList />}
            title={
              tab === "active"
                ? "No active bookings"
                : tab === "completed"
                  ? "No completed trips yet"
                  : "No cancelled bookings"
            }
            text={
              tab === "active"
                ? isCustomer
                  ? "When you accept a quote, the booking shows up here."
                  : "When a customer accepts your quote, the booking shows up here."
                : undefined
            }
            action={
              tab === "active" ? (
                <ButtonLink href={isCustomer ? "/search" : "/find-loads"} variant="secondary">
                  {isCustomer ? "Find trucks" : "Find loads"}
                </ButtonLink>
              ) : undefined
            }
          />
        ) : null}
      </div>
    </>
  );
}
