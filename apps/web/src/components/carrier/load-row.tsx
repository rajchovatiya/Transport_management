"use client";

import { formatDate, formatINR, formatWeight } from "@tx/utils";
import { CircleCheck, MessageCircle, Send } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { findVehicle } from "@/lib/data";
import type { BoardLoad } from "@/lib/carrier-data";

/** One customer load with "Send quote" / "Chat". Used in Find loads and on truck posts. */
export function LoadRow({
  load,
  tag,
  quoted,
  onQuote,
}: {
  load: BoardLoad;
  tag?: ReactNode;
  quoted: boolean;
  onQuote: () => void;
}) {
  const truck = findVehicle(load.typeCode)?.short ?? "Any truck";
  return (
    <div className="flex flex-wrap items-start gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
          <Link href={`/load/${load.id}`} className="hover:underline">
            {load.from} → {load.to}
          </Link>
          {tag}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft">
          {load.goods} · {formatWeight(load.weightKg)} · {truck}
          {load.body !== "Any" ? `, ${load.body.toLowerCase()}` : ""}
        </p>
        <p className="mt-0.5 text-sm text-ink-muted">
          {load.customer} · Pickup {formatDate(load.date, { withYear: false })} · Posted{" "}
          {load.posted} ·{" "}
          {load.quotes === 0
            ? "No quotes yet"
            : `${load.quotes} ${load.quotes === 1 ? "quote" : "quotes"}`}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="text-right">
          <p className="tabular font-bold text-ink">
            {load.budget ? formatINR(load.budget) : "Open"}
          </p>
          <p className="text-xs text-ink-muted">
            {load.budget ? "Customer's budget" : "Customer wants quotes"}
          </p>
        </div>
        <div className="flex gap-2">
          <ButtonLink
            href="/enquiries"
            variant="outline"
            size="sm"
            aria-label={`Chat with ${load.customer}`}
          >
            <MessageCircle />
          </ButtonLink>
          {quoted ? (
            <Badge tone="success" className="h-9 px-3 text-sm">
              <CircleCheck aria-hidden /> Quote sent
            </Badge>
          ) : (
            <Button size="sm" onClick={onQuote}>
              <Send /> Send quote
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
