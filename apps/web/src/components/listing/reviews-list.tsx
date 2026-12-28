"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Segmented } from "@tx/ui/segmented";
import { cn } from "@/lib/cn";
import { REVIEW_POOL, ratingSplit } from "@/lib/account-data";

function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            size,
            n <= Math.round(value) ? "fill-accent text-accent" : "text-slate-300",
          )}
          aria-hidden
        />
      ))}
    </span>
  );
}

type Filter = "all" | "5" | "4" | "low" | "reply";

/** All reviews of a transporter. Only customers with a completed booking can review. */
export function ReviewsList({
  carrierName,
  rating,
  count,
}: {
  carrierName: string;
  rating: number;
  count: number;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const split = ratingSplit(rating, count);
  const shown = REVIEW_POOL.filter((r) =>
    filter === "all"
      ? true
      : filter === "5"
        ? r.rating === 5
        : filter === "4"
          ? r.rating === 4
          : filter === "low"
            ? r.rating <= 3
            : Boolean(r.reply),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <Card className="self-start p-5 lg:sticky lg:top-24">
        <p className="text-4xl font-bold text-ink">{rating.toFixed(1)}</p>
        <Stars value={rating} size="size-5" />
        <p className="mt-1 text-sm text-ink-muted">{count} reviews from real bookings</p>
        <ul className="mt-4 space-y-1.5" aria-label="Reviews by stars">
          {([5, 4, 3, 2, 1] as const).map((n) => (
            <li key={n} className="flex items-center gap-2 text-sm">
              <span className="w-6 text-ink-soft">{n}★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${count ? (split[n] / count) * 100 : 0}%` }}
                />
              </span>
              <span className="tabular w-8 text-right text-ink-muted">{split[n]}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div>
        <Segmented
          label="Filter reviews"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "5", label: "5 stars" },
            { value: "4", label: "4 stars" },
            { value: "low", label: "3 or less" },
            { value: "reply", label: "With reply" },
          ]}
        />
        <p className="mt-3 text-sm text-ink-muted">
          Showing the {shown.length} latest. Older reviews load as you scroll (after launch).
        </p>
        <Card className="mt-3">
          <ul className="divide-y divide-line">
            {shown.map((r) => (
              <li key={r.name} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{r.name}</p>
                  <Stars value={r.rating} />
                </div>
                <p className="text-xs text-ink-muted">{r.when} · Completed booking</p>
                {r.tags.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.tags.map((t) => (
                      <Badge key={t} tone="neutral">
                        {t}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <p className="mt-2 text-ink-soft">{r.text}</p>
                {r.reply ? (
                  <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">
                    <span className="font-semibold text-ink">Reply from {carrierName}:</span>{" "}
                    {r.reply}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          {shown.length === 0 ? (
            <EmptyState icon={<Star />} title="No reviews match" text="Try another filter." />
          ) : null}
        </Card>
      </div>
    </div>
  );
}
