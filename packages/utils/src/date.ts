export const IST_TIME_ZONE = "Asia/Kolkata";

type DateInput = Date | string;

function toDate(input: DateInput): Date {
  // Date-only strings ("2026-12-26") are treated as that calendar day.
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return new Date(`${input}T12:00:00+05:30`);
  }
  return typeof input === "string" ? new Date(input) : input;
}

const dayMonthYear = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: IST_TIME_ZONE,
});
const dayMonth = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: IST_TIME_ZONE,
});
const weekdayDayMonth = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: IST_TIME_ZONE,
});
const timeOfDay = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: IST_TIME_ZONE,
});

/** "26 Dec 2026" (or "26 Dec" without year) in Indian time. */
export function formatDate(input: DateInput, options: { withYear?: boolean } = {}): string {
  const date = toDate(input);
  if (Number.isNaN(date.getTime())) return "—";
  return (options.withYear === false ? dayMonth : dayMonthYear).format(date);
}

/** "Sat, 26 Dec" */
export function formatDayLabel(input: DateInput): string {
  const date = toDate(input);
  if (Number.isNaN(date.getTime())) return "—";
  return weekdayDayMonth.format(date);
}

/** "3:45 pm" in Indian time. */
export function formatTime(input: DateInput): string {
  const date = toDate(input);
  if (Number.isNaN(date.getTime())) return "—";
  return timeOfDay.format(date);
}

/** "26 – 28 Dec", "30 Dec – 2 Jan", or a single day "26 Dec". */
export function formatDateRange(from: DateInput, to: DateInput): string {
  const a = toDate(from);
  const b = toDate(to);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return "—";
  const left = dayMonth.format(a);
  const right = dayMonth.format(b);
  if (left === right) return left;
  const [aDay, aMonth] = left.split(" ");
  const [bDay, bMonth] = right.split(" ");
  if (aMonth === bMonth) return `${aDay} – ${bDay} ${bMonth}`;
  return `${left} – ${right}`;
}

/** Today's date in India as "YYYY-MM-DD", optionally shifted by whole days. */
export function istDateString(offsetDays = 0, now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: IST_TIME_ZONE,
  }).format(shifted);
  return parts; // en-CA formats as YYYY-MM-DD
}

/** Adds whole days to a "YYYY-MM-DD" string. */
export function addDays(dateOnly: string, days: number): string {
  return istDateString(days, toDate(dateOnly));
}
