const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Computes the 15th (check) character of a GSTIN from its first 14 characters. */
export function gstinCheckChar(first14: string): string {
  const input = first14.toUpperCase();
  if (input.length !== 14) throw new Error("GSTIN check needs exactly 14 characters");
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = CHARSET.indexOf(input.charAt(i));
    if (value < 0) throw new Error(`Invalid GSTIN character: ${input.charAt(i)}`);
    const product = value * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET.charAt((36 - (sum % 36)) % 36);
}

/** Format + checksum validation. Does not check that the GSTIN is registered or active. */
export function isValidGSTIN(input: string): boolean {
  const value = input.trim().toUpperCase();
  if (!GSTIN_PATTERN.test(value)) return false;
  return gstinCheckChar(value.slice(0, 14)) === value.charAt(14);
}

/** The 2-digit GST state code at the start of a GSTIN ("24" = Gujarat). */
export function gstinStateCode(input: string): string | null {
  const value = input.trim().toUpperCase();
  return GSTIN_PATTERN.test(value) ? value.slice(0, 2) : null;
}
