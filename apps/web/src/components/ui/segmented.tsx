"use client";

import { cn } from "@/lib/cn";

export type SegmentOption<T extends string> = { value: T; label: string; count?: number };

/** A row of filter tabs: "Live (9) · Booked (2) · Expired (1)". Scrolls sideways on small phones. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("-mx-1 overflow-x-auto px-1", className)}>
      <div
        className="inline-flex gap-1 rounded-xl bg-white p-1 shadow-card"
        role="radiogroup"
        aria-label={label}
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
              value === o.value ? "bg-brand-600 text-white" : "text-ink-soft hover:bg-slate-50",
            )}
          >
            {o.label}
            {o.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs",
                  value === o.value ? "bg-white/20" : "bg-slate-100 text-ink-muted",
                )}
              >
                {o.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}
