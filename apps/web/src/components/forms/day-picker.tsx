"use client";

import { cn } from "@/lib/cn";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export type Day = (typeof DAYS)[number];

/** "Daily", "Every Mon, Thu" (always in week order). */
export function daysLabel(days: readonly string[]): string {
  if (days.length === 0) return "No days chosen";
  if (days.length === DAYS.length) return "Daily";
  return `Every ${DAYS.filter((d) => days.includes(d)).join(", ")}`;
}

/** Big tappable weekday chips plus a "Daily" shortcut. */
export function DayPicker({
  value,
  onChange,
}: {
  value: readonly string[];
  onChange: (days: Day[]) => void;
}) {
  const all = value.length === DAYS.length;
  const toggle = (d: Day) =>
    onChange(
      value.includes(d)
        ? DAYS.filter((x) => x !== d && value.includes(x))
        : DAYS.filter((x) => x === d || value.includes(x)),
    );
  return (
    <div className="flex flex-wrap gap-2">
      {DAYS.map((d) => {
        const on = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(d)}
            className={cn(
              "h-10 min-w-12 rounded-xl border px-3 text-sm font-semibold transition-colors",
              on
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-line bg-white text-ink-soft hover:border-brand-300",
            )}
          >
            {d}
          </button>
        );
      })}
      <button
        type="button"
        onClick={() => onChange(all ? [] : [...DAYS])}
        className="h-10 rounded-xl px-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
      >
        {all ? "Clear" : "Daily"}
      </button>
    </div>
  );
}
