"use client";

import { formatDate, formatINR, formatTime } from "@tx/utils";
import { CircleCheck, CircleX, Clock, MessageCircle, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Avatar, Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import type { Quote } from "@/lib/mock";

const INCLUDES: Array<[keyof Quote, string]> = [
  ["loadingIncluded", "Loading"],
  ["unloadingIncluded", "Unloading"],
  ["tollIncluded", "Toll"],
  ["gstIncluded", "GST"],
];

export function QuoteList({ quotes }: { quotes: Quote[] }) {
  const [sort, setSort] = useState<"price" | "rating">("price");
  const [accepting, setAccepting] = useState<Quote | null>(null);
  const [accepted, setAccepted] = useState(false);

  const lowest = Math.min(...quotes.map((q) => q.amount));
  const sorted = [...quotes].sort((a, b) =>
    sort === "price" ? a.amount - b.amount : b.carrier.rating - a.carrier.rating,
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">{quotes.length} quotes received</h2>
        <div
          className="flex rounded-xl bg-white p-1 shadow-card"
          role="radiogroup"
          aria-label="Sort quotes"
        >
          {(["price", "rating"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={sort === s}
              onClick={() => setSort(s)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-semibold",
                sort === s ? "bg-brand-600 text-white" : "text-ink-soft hover:bg-slate-50",
              )}
            >
              {s === "price" ? "Lowest price" : "Best rating"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {sorted.map((q) => (
          <Card
            key={q.id}
            className={cn("p-5", q.amount === lowest && "border-brand-300 ring-2 ring-brand-100")}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={q.carrier.name} />
                <div>
                  <Link
                    href={`/t/${q.carrier.slug}`}
                    className="font-semibold text-ink hover:text-brand-700 hover:underline"
                  >
                    {q.carrier.name}
                  </Link>
                  <p className="flex items-center gap-2 text-sm text-ink-muted">
                    <Star className="size-4 fill-accent text-accent" aria-hidden />{" "}
                    {q.carrier.rating.toFixed(1)} · {q.carrier.completedTrips} trips ·{" "}
                    {q.carrier.city}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {q.amount === lowest ? <Badge tone="success">Lowest price</Badge> : null}
                <p className="tabular mt-1 text-2xl font-bold text-ink">{formatINR(q.amount)}</p>
                <p className="text-xs text-ink-muted">Final price for full truck</p>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-2">
              {INCLUDES.map(([key, label]) => {
                const yes = Boolean(q[key]);
                return (
                  <li
                    key={label}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm",
                      yes
                        ? "bg-success-soft text-green-800"
                        : "bg-slate-100 text-ink-muted line-through decoration-1",
                    )}
                  >
                    {yes ? (
                      <CircleCheck className="size-4" aria-hidden />
                    ) : (
                      <CircleX className="size-4" aria-hidden />
                    )}
                    {label}
                    <span className="sr-only">{yes ? "included" : "not included"}</span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-ink-muted">Advance</dt>
                <dd className="font-semibold text-ink">{q.advancePct}% at loading</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Reaches in</dt>
                <dd className="font-semibold text-ink">
                  {q.transitDays} {q.transitDays === 1 ? "day" : "days"}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Valid till</dt>
                <dd className="flex items-center gap-1 font-semibold text-ink">
                  <Clock className="size-3.5 text-ink-muted" aria-hidden />
                  {formatDate(q.validTill, { withYear: false })}, {formatTime(q.validTill)}
                </dd>
              </div>
            </dl>
            {q.note ? (
              <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">
                “{q.note}”
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setAccepted(false);
                  setAccepting(q);
                }}
              >
                <CircleCheck /> Accept quote
              </Button>
              <ButtonLink href="/enquiries" variant="outline">
                <MessageCircle /> Chat
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>

      <Dialog
        open={accepting !== null}
        onClose={() => setAccepting(null)}
        title={accepted ? "Booking confirmed" : "Accept this quote?"}
      >
        {accepting && !accepted ? (
          <>
            <p className="text-ink-soft">
              You are booking{" "}
              <span className="font-semibold text-ink">{accepting.carrier.name}</span> for{" "}
              <span className="font-semibold text-ink">{formatINR(accepting.amount)}</span>. Other
              transporters will be told that the load is booked.
            </p>
            <Notice tone="warning" className="mt-4" title="Pay only after the truck arrives">
              Advance of {accepting.advancePct}% (
              {formatINR(Math.round((accepting.amount * accepting.advancePct) / 100))}) is paid at
              loading, not before.
            </Notice>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => setAccepting(null)}>
                Not now
              </Button>
              <Button onClick={() => setAccepted(true)}>Yes, book this truck</Button>
            </div>
          </>
        ) : null}
        {accepting && accepted ? (
          <div className="text-center">
            <CircleCheck className="mx-auto size-14 text-success" aria-hidden />
            <p className="mt-3 text-lg font-semibold">Your truck is booked</p>
            <p className="mt-1 text-ink-muted">
              {accepting.carrier.name} will share the truck number and driver details soon. You can
              follow every step on the booking page.
            </p>
            <ButtonLink href="/bookings/TX-2612-000123" full className="mt-5">
              Open my booking
            </ButtonLink>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
