import { formatINR } from "@tx/utils";
import { CircleCheck, MoveRight, Repeat, Route, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { MatchKind, PriceBasis } from "@/lib/types";

export function MatchTag({ kind, extraKm }: { kind: MatchKind; extraKm?: number }) {
  switch (kind) {
    case "direct":
      return (
        <Badge tone="success">
          <CircleCheck aria-hidden /> Direct
        </Badge>
      );
    case "on-route":
      return (
        <Badge tone="brand">
          <Route aria-hidden /> Passes your city
        </Badge>
      );
    case "extension":
      return (
        <Badge tone="accent">
          <MoveRight aria-hidden /> +{extraKm ?? 0} km extra
        </Badge>
      );
    case "regular":
      return (
        <Badge tone="brand">
          <Repeat aria-hidden /> Regular route
        </Badge>
      );
  }
}

const BASIS_LABEL: Record<PriceBasis, string> = {
  expected: "Expected by transporter",
  "agency-rate": "Agency's rate",
  estimate: "Estimated price",
};

/** Indicative price. Never looks like a confirmed quote (that is QuoteCard). */
export function PriceTag({
  amount,
  basis,
  size = "md",
  align = "right",
}: {
  amount: number;
  basis: PriceBasis;
  size?: "md" | "lg";
  align?: "left" | "right";
}) {
  return (
    <div className={cn(align === "right" ? "text-right" : "text-left")}>
      <div className={cn("tabular font-bold text-ink", size === "lg" ? "text-3xl" : "text-xl")}>
        <span className="mr-0.5 text-ink-muted" title="About">
          ≈
        </span>
        {formatINR(amount)}
      </div>
      <div className="mt-0.5 text-xs font-medium text-ink-muted">
        {BASIS_LABEL[basis]} · not final
      </div>
    </div>
  );
}

/** Horizontal list of stops: ● Rajkot ── Delhi ── ● Dehradun */
export function RouteLine({
  stops,
  highlight = [],
  size = "md",
}: {
  stops: string[];
  highlight?: string[];
  size?: "md" | "lg";
}) {
  return (
    <ol
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1",
        size === "lg" ? "text-lg" : "text-[15px]",
      )}
    >
      {stops.map((stop, i) => {
        const isEnd = i === 0 || i === stops.length - 1;
        const isHighlighted = highlight.includes(stop);
        return (
          <li key={`${stop}-${i}`} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden className="h-0.5 w-5 rounded bg-slate-300 sm:w-8" /> : null}
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  "rounded-full",
                  isEnd ? "size-2.5 bg-brand-600" : "size-2 border-2 border-slate-400 bg-white",
                  isHighlighted && "ring-4 ring-brand-100",
                )}
              />
              <span
                className={cn(
                  isEnd ? "font-semibold text-ink" : "text-ink-soft",
                  isHighlighted && "text-brand-700",
                )}
              >
                {stop}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function SafetyTip({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl border border-amber-200 bg-warning-soft p-4 text-sm text-amber-950",
        className,
      )}
    >
      <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
      <div>
        <p className="font-semibold">Stay safe</p>
        <p className="mt-0.5 opacity-90">
          Never pay any advance before the truck reaches your pickup point. Never share OTPs. If
          someone asks for &quot;token money&quot;, report them.
        </p>
      </div>
    </div>
  );
}
