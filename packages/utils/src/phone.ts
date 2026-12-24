/**
 * Returns an Indian mobile number in E.164 form (+91XXXXXXXXXX), or null if invalid.
 * Accepts "98765 43210", "+91-98765-43210", "09876543210", "919876543210".
 */
export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let ten = digits;
  if (digits.length === 12 && digits.startsWith("91")) ten = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) ten = digits.slice(1);
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}

export function isValidIndianMobile(input: string): boolean {
  return normalizeIndianMobile(input) !== null;
}

/** "+919876543210" → "+91 98765 43210" */
export function formatIndianMobile(input: string): string {
  const e164 = normalizeIndianMobile(input);
  if (!e164) return input;
  const ten = e164.slice(3);
  return `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;
}

/** "+919876543210" → "+91 98••• ••210" (for lists and admin views). */
export function maskIndianMobile(input: string): string {
  const e164 = normalizeIndianMobile(input);
  if (!e164) return "—";
  const ten = e164.slice(3);
  return `+91 ${ten.slice(0, 2)}••• ••${ten.slice(7)}`;
}
