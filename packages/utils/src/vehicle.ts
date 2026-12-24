/** RTO state / UT codes used on Indian number plates (including older codes still on the road). */
const STATE_CODES = new Set([
  "AN",
  "AP",
  "AR",
  "AS",
  "BR",
  "CG",
  "CH",
  "DD",
  "DL",
  "DN",
  "GA",
  "GJ",
  "HP",
  "HR",
  "JH",
  "JK",
  "KA",
  "KL",
  "LA",
  "LD",
  "MH",
  "ML",
  "MN",
  "MP",
  "MZ",
  "NL",
  "OD",
  "OR",
  "PB",
  "PY",
  "RJ",
  "SK",
  "TG",
  "TN",
  "TR",
  "TS",
  "UA",
  "UK",
  "UP",
  "WB",
]);

/** Standard plate: GJ 03 AB 1234, DL 1C AB 1234, MH 12 A 1234 */
const STANDARD = /^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{4})$/;
/** Bharat (BH) series: 22 BH 1234 AA */
const BH_SERIES = /^(\d{2})(BH)(\d{4})([A-Z]{1,2})$/;

/** Uppercases and removes spaces/dashes: "gj-03 ab 1234" → "GJ03AB1234". */
export function normalizeVehicleNumber(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidVehicleNumber(input: string): boolean {
  const value = normalizeVehicleNumber(input);
  if (BH_SERIES.test(value)) return true;
  const match = STANDARD.exec(value);
  return match !== null && STATE_CODES.has(match[1] ?? "");
}

/** "GJ03AB1234" → "GJ 03 AB 1234"; "22BH1234AA" → "22 BH 1234 AA". Unknown formats are returned normalised. */
export function formatVehicleNumber(input: string): string {
  const value = normalizeVehicleNumber(input);
  const bh = BH_SERIES.exec(value);
  if (bh) return bh.slice(1).join(" ");
  const standard = STANDARD.exec(value);
  if (standard) return standard.slice(1).filter(Boolean).join(" ");
  return value;
}
