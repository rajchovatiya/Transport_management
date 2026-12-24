const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Formats rupees with Indian digit grouping: 125000 → "₹1,25,000". */
export function formatINR(amount: number | string): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(value)) return "—";
  return inrFormatter.format(Math.round(value));
}

/** Rounds to the nearest step (default ₹500), used for price estimates. */
export function roundToStep(value: number, step = 500): number {
  if (step <= 0) throw new Error("step must be positive");
  return Math.round(value / step) * step;
}
