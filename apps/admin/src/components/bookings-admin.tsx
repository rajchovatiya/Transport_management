"use client";

import { formatDate, formatINR } from "@tx/utils";
import { ArrowLeft, Gavel, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Card, CardHeader } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Input, Select } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { BOOKINGS, ORGS, type AdminBooking } from "@/lib/data";
import { DataTable, Require } from "./bits";

const STATUS_TONE: Record<AdminBooking["status"], "accent" | "brand" | "success" | "neutral"> = {
  "Waiting for truck": "accent",
  "Truck assigned": "brand",
  "On the way": "brand",
  Delivered: "success",
  Cancelled: "neutral",
};

const orgId = (name: string) => ORGS.find((o) => o.name === name)?.id;

function OrgLink({ name }: { name: string }) {
  const id = orgId(name);
  return id ? (
    <Link href={`/orgs/${id}`} className="text-brand-700 hover:underline">
      {name}
    </Link>
  ) : (
    <span>{name}</span>
  );
}

/** A-17: every booking, read-only. Support uses it to answer questions and check disputes. */
export function BookingsAdmin({ initialQuery = "" }: { initialQuery?: string }) {
  return (
    <Require perm="bookings:read">
      <ListBody initialQuery={initialQuery} />
    </Require>
  );
}

function ListBody({ initialQuery }: { initialQuery: string }) {
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState<"all" | AdminBooking["status"]>("all");
  const words = q.trim().toLowerCase();
  const shown = BOOKINGS.filter(
    (b) =>
      (status === "all" || b.status === status) &&
      (!words ||
        `${b.number} ${b.from} ${b.to} ${b.customer} ${b.carrier}`.toLowerCase().includes(words)),
  );
  return (
    <>
      <PageHeader
        title="Bookings"
        description="All bookings, read-only. Payments happen between users; these are their records."
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="min-w-64 flex-1">
          <label htmlFor="bk-search" className="sr-only">
            Search bookings
          </label>
          <Input
            id="bk-search"
            type="search"
            icon={<Search />}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Booking number, city or business"
          />
        </div>
        <div className="w-48">
          <label htmlFor="bk-status" className="sr-only">
            Status
          </label>
          <Select
            id="bk-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="all">Any status</option>
            {Object.keys(STATUS_TONE).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </div>
      </div>
      {shown.length ? (
        <DataTable
          caption="Bookings"
          head={[
            { label: "Booking" },
            { label: "Route" },
            { label: "Customer" },
            { label: "Transporter" },
            { label: "Amount", align: "right" },
            { label: "Created" },
            { label: "Status" },
          ]}
        >
          {shown.map((b) => (
            <tr key={b.number} className="hover:bg-slate-50">
              <th scope="row" className="px-4 py-3 text-left">
                <Link
                  href={`/bookings/${b.number}`}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {b.number}
                </Link>
              </th>
              <td className="px-4 py-3 text-ink-soft">
                {b.from} → {b.to}
              </td>
              <td className="px-4 py-3 text-ink-soft">
                <OrgLink name={b.customer} />
              </td>
              <td className="px-4 py-3 text-ink-soft">
                <OrgLink name={b.carrier} />
              </td>
              <td className="tabular px-4 py-3 text-right text-ink">{formatINR(b.amount)}</td>
              <td className="px-4 py-3 text-ink-soft">{formatDate(b.created)}</td>
              <td className="px-4 py-3">
                <span className="flex flex-wrap gap-1">
                  <Badge tone={STATUS_TONE[b.status]}>{b.status}</Badge>
                  {b.disputeId ? (
                    <Badge tone="warning">
                      <Gavel aria-hidden /> Dispute
                    </Badge>
                  ) : null}
                </span>
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <EmptyState icon={<Search />} title="No bookings match" />
      )}
    </>
  );
}

/** A-18: one booking, read-only. */
export function BookingAdminDetail({ booking: b }: { booking: AdminBooking }) {
  return (
    <Require perm="bookings:read">
      <Link
        href="/bookings"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Bookings
      </Link>
      <PageHeader
        title={`${b.from} → ${b.to}`}
        description={`Booking ${b.number} · created ${formatDate(b.created)}`}
        action={
          <Badge tone={STATUS_TONE[b.status]} className="px-3 py-1.5 text-sm">
            {b.status}
          </Badge>
        }
      />
      {b.disputeId ? (
        <Notice
          tone="warning"
          icon={<Gavel />}
          className="mb-5"
          title={`This booking has a dispute: ${b.disputeId}`}
        >
          <Link href={`/disputes/${b.disputeId}`} className="font-semibold underline">
            Open the dispute
          </Link>
        </Notice>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Parties" />
          <dl className="grid gap-4 px-5 py-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-ink-muted">Customer</dt>
              <dd className="font-semibold">
                <OrgLink name={b.customer} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Transporter</dt>
              <dd className="font-semibold">
                <OrgLink name={b.carrier} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Agreed price</dt>
              <dd className="tabular font-semibold text-ink">{formatINR(b.amount)}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">Payment</dt>
              <dd className="text-ink-soft">Directly between them</dd>
            </div>
          </dl>
        </Card>
        <Card>
          <CardHeader title="What support can see" />
          <ul className="list-disc space-y-1 px-10 py-5 text-sm text-ink-soft">
            <li>Booking steps, LR, e-way bill and delivery photo</li>
            <li>Chat history, only when a report or dispute exists</li>
            <li>Phone numbers stay hidden unless your role can reveal them</li>
          </ul>
        </Card>
      </div>
    </Require>
  );
}
