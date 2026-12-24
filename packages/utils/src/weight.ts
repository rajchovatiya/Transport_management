const kgFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 750 → "750 kg", 1000 → "1 tonne", 2500 → "2.5 tonnes". */
export function formatWeight(kg: number): string {
  if (!Number.isFinite(kg) || kg < 0) return "—";
  if (kg < 1000) return `${kgFormatter.format(kg)} kg`;
  const tonnes = Math.round((kg / 1000) * 10) / 10;
  return `${tonnes} ${tonnes === 1 ? "tonne" : "tonnes"}`;
}
