import { DIAL_CODES } from "@/content/dial-codes";

export const HOME_CODE = DIAL_CODES[0][1];
const CODES = new Set(DIAL_CODES.map(([, code]) => code));

/** Italy, San Marino, Benin, the Congo, Ivory Coast and Gabon dial their first 0 from abroad too. Elsewhere it's dropped. */
const KEEPS_ZERO = new Set(["39", "378", "229", "242", "225", "241"]);

/**
 * A number as it's dialled from anywhere, such as "+44 7700900123", or null if
 * it can't be one. A code typed in front of the number beats the chosen one.
 */
export function internationalNumber(code: string, typed: string): string | null {
  if (!/^[0-9+() .\-]{5,40}$/.test(typed)) return null;
  let number = typed.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  const whole = /^(?:\+|00)(\d+)$/.exec(number)?.[1];
  if (whole) {
    // No code is the start of another, so only one length can match.
    code = [1, 2, 3].map((n) => whole.slice(0, n)).find((c) => CODES.has(c)) ?? "";
    number = whole.slice(code.length);
  }
  if (!CODES.has(code)) return null;
  if (!KEEPS_ZERO.has(code)) number = number.replace(/^0/, "");
  // 15 digits is the most a number can have, its code included.
  return /^\d{5,}$/.test(number) && code.length + number.length <= 15 ? `+${code} ${number}` : null;
}
