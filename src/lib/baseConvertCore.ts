// Positional number-base conversion. Values are parsed as BigInt so large
// 64-bit values convert exactly — parseInt silently loses precision past
// 2^53, and a base converter that rounds big hex values is worse than none.

export type Base = 2 | 8 | 10 | 16;

export const BASE_LABELS: Record<Base, string> = {
  2: "binary",
  8: "octal",
  10: "decimal",
  16: "hexadecimal",
};

const DIGITS = "0123456789abcdef";

export interface ConversionResult {
  value: bigint | null;
  error: string | null;
}

// Digit-by-digit BigInt parse — exact past 2^53 where parseInt goes lossy.
// Accepts optional 0x/0o/0b prefixes and # for hex, whitespace tolerant.
export function parseExact(input: string, base: Base): ConversionResult {
  const pre = preValidate(input, base);
  if (pre.error || pre === null || pre.cleaned === null) return { value: null, error: pre.error };
  let acc = 0n;
  const b = BigInt(base);
  for (const ch of pre.cleaned) {
    acc = acc * b + BigInt(DIGITS.indexOf(ch));
  }
  return { value: acc, error: null };
}

function preValidate(input: string, base: Base): { cleaned: string | null; error: string | null } {
  const raw = input.trim().toLowerCase();
  if (raw.length === 0) return { cleaned: null, error: null };
  let text = raw;
  if (base === 16 && (text.startsWith("0x") || text.startsWith("#"))) text = text.replace(/^(0x|#)/, "");
  if (base === 8 && text.startsWith("0o")) text = text.slice(2);
  if (base === 2 && text.startsWith("0b")) text = text.slice(2);
  if (text.length === 0) return { cleaned: null, error: "Nothing left after the prefix — enter at least one digit." };
  const valid = DIGITS.slice(0, base);
  for (const ch of text) {
    if (!valid.includes(ch)) {
      return {
        cleaned: null,
        error: `'${ch}' is not a valid ${BASE_LABELS[base]} digit — ${BASE_LABELS[base]} uses only ${valid.split("").join(" ")}.`,
      };
    }
  }
  return { cleaned: text, error: null };
}

export function toBase(value: bigint, base: Base): string {
  if (value === 0n) return "0";
  const b = BigInt(base);
  let v = value;
  let out = "";
  while (v > 0n) {
    out = DIGITS[Number(v % b)] + out;
    v = v / b;
  }
  return out;
}

export function convertAll(value: bigint): Record<Base, string> {
  return {
    2: toBase(value, 2),
    8: toBase(value, 8),
    10: toBase(value, 10),
    16: toBase(value, 16),
  };
}
