import { formatDateRange } from "@tx/utils";
import { Calendar, Clock, Truck } from "lucide-react";
import Link from "next/link";
import { Avatar, Rating } from "@/components/ui/misc";
import { toSearchParams } from "@/lib/search";
import type { ResultItem, SearchQuery } from "@/lib/types";
import { MatchTag, PriceTag, RouteLine } from "./bits";
import { ContactActions } from "./contact-actions";

export function TruckCard({ item, query }: { item: ResultItem; query: SearchQuery }) {
  const href = `/truck/${item.id}?${toSearchParams(query)}`;
  const stops = [item.from, ...item.via, item.to];

  return (
    <article className="rounded-card border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-raised sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <MatchTag kind={item.kind} extraKm={item.extraKm} />
          <h3 className="mt-2 text-lg font-semibold text-ink">
            <Link href={href} className="hover:text-brand-700 hover:underline">
              {item.vehicle.short} · {item.body}
            </Link>
          </h3>
        </div>
        <PriceTag amount={item.price} basis={item.priceBasis} />
      </div>

      <div className="mt-3">
        <RouteLine stops={stops} highlight={[query.from, query.to]} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-4 text-ink-muted" aria-hidden />
          {item.schedule ??
            (item.availableFrom && item.availableTo
              ? `Free ${formatDateRange(item.availableFrom, item.availableTo)}`
              : "Ask for date")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Truck className="size-4 text-ink-muted" aria-hidden />
          Carries up to {item.vehicle.capacityKg / 1000} tonnes
        </span>
        {item.transitDays ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-ink-muted" aria-hidden />
            Reaches in {item.transitDays}
          </span>
        ) : null}
      </div>

      {item.kind === "extension" && item.extraKm !== undefined ? (
        <p className="mt-3 rounded-xl bg-accent-soft px-3 py-2 text-sm text-amber-900">
          Going to {item.to}. Ready to drive up to {item.maxExtraKm} km more; {query.to} is about{" "}
          {item.extraKm} km extra.
        </p>
      ) : null}
      {item.kind === "on-route" ? (
        <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
          Starts in {item.from} and passes through {query.from} on the way to {item.to}.
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href={`/t/${item.carrier.slug}`} className="group flex min-w-0 items-center gap-3">
          <Avatar name={item.carrier.name} size="sm" />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink group-hover:text-brand-700 group-hover:underline">
              {item.carrier.name}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
              <Rating value={item.carrier.rating} className="text-xs" />
              <span>· Replies in ~{item.carrier.replyMinutes} min</span>
              <span>· {item.postedAgo}</span>
            </span>
          </span>
        </Link>
        <ContactActions
          carrierName={item.carrier.name}
          replyMinutes={item.carrier.replyMinutes}
          trip={{ from: query.from, to: query.to, date: query.date, weightKg: query.weightKg }}
        />
      </div>
    </article>
  );
}
