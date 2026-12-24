"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export type ColumnDatum = { label: string; value: number };

/** Clean axis steps: 1, 2, 5 × 10ⁿ. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const n = raw / power;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power;
}

/**
 * Single-series column chart (dataviz spec): ≤24px columns with 4px rounded tops,
 * hairline grid, one direct label on the latest value, hover/focus tooltip per column.
 * Values always stay reachable without hover through the table view on the page.
 */
export function ColumnChart({
  data,
  unit,
  height = 180,
}: {
  data: ColumnDatum[];
  /** Word for the value in tooltips, e.g. "enquiries" */
  unit: string;
  height?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const last = data.length - 1;

  return (
    <div className="flex gap-2">
      {/* Y axis */}
      <div
        className="relative w-7 shrink-0 text-right text-xs text-ink-muted tabular"
        style={{ height }}
        aria-hidden
      >
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute right-0"
            style={{ bottom: `${(t / top) * 100}%`, transform: "translateY(50%)" }}
          >
            {t.toLocaleString("en-IN")}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        {/* Plot */}
        <div className="relative" style={{ height }}>
          {ticks.map((t) => (
            <span
              key={t}
              aria-hidden
              className={cn("absolute inset-x-0 h-px", t === 0 ? "bg-slate-300" : "bg-slate-100")}
              style={{ bottom: `${(t / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex">
            {data.map((d, i) => {
              const pct = (d.value / top) * 100;
              const isActive = active === i;
              return (
                <div
                  key={d.label}
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.label}: ${d.value} ${unit}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="relative flex h-full flex-1 cursor-default items-end justify-center rounded-md outline-none focus-visible:bg-brand-50/60"
                >
                  <span
                    className={cn(
                      "block w-[60%] max-w-6 rounded-t-[4px] transition-colors",
                      isActive ? "bg-brand-500" : "bg-brand-600",
                    )}
                    style={{ height: `${pct}%` }}
                  />
                  {i === last && !isActive ? (
                    <span
                      className="absolute text-xs font-semibold text-ink tabular"
                      style={{ bottom: `calc(${pct}% + 4px)` }}
                    >
                      {d.value}
                    </span>
                  ) : null}
                  {isActive ? (
                    <span
                      role="presentation"
                      className="pointer-events-none absolute z-10 rounded-lg bg-ink px-2.5 py-1.5 text-center whitespace-nowrap shadow-raised"
                      style={{ bottom: `calc(${pct}% + 8px)` }}
                    >
                      <span className="block text-sm font-bold text-white tabular">{d.value}</span>
                      <span className="block text-[11px] text-slate-300">
                        {unit} · week of {d.label}
                      </span>
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
        {/* X axis */}
        <div className="mt-2 flex text-xs text-ink-muted" aria-hidden>
          {data.map((d, i) => (
            <span
              key={d.label}
              className={cn(
                "flex-1 text-center",
                i % 2 === 1 && i !== last && "invisible sm:visible",
              )}
            >
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
