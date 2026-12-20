// Pure password/passphrase generation logic. Randomness comes exclusively
// from crypto.getRandomValues — never Math.random — because a password
// generator is only as strong as its entropy source, and Math.random is
// neither uniform-enough nor unpredictable. Rejection sampling avoids the
// modulo bias that naive `byte % length` introduces.

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
}

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 128;
export const DEFAULT_OPTIONS: PasswordOptions = {
  length: 20,
  uppercase: true,
  lowercase: true,
  digits: true,
  symbols: true,
};

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
// Typeable ASCII symbols — excludes quotes, backslash and backtick so
// generated passwords paste cleanly into shell strings and config files.
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.<>?";

export function charsetFor(opts: PasswordOptions): string {
  let cs = "";
  if (opts.uppercase) cs += UPPERCASE;
  if (opts.lowercase) cs += LOWERCASE;
  if (opts.digits) cs += DIGITS;
  if (opts.symbols) cs += SYMBOLS;
  return cs;
}

export function validateOptions(opts: PasswordOptions): string | null {
  if (!Number.isInteger(opts.length) || opts.length < MIN_LENGTH || opts.length > MAX_LENGTH) {
    return `Length must be a whole number between ${MIN_LENGTH} and ${MAX_LENGTH}.`;
  }
  if (charsetFor(opts).length === 0) {
    return "Select at least one character set — a password cannot be built from nothing.";
  }
  return null;
}

// Uniform random index in [0, max) via rejection sampling — the standard
// bias-free construction: discard bytes that would unevenly wrap.
export function unbiasedIndex(randomByte: number, max: number): number | null {
  const limit = Math.floor(256 / max) * max;
  if (randomByte >= limit) return null;
  return randomByte % max;
}

export function generatePassword(opts: PasswordOptions, randomBytes?: (n: number) => Uint8Array): string {
  const error = validateOptions(opts);
  if (error) throw new Error(error);
  const cs = charsetFor(opts);
  const rand = randomBytes ?? ((n: number) => {
    const buf = new Uint8Array(n);
    crypto.getRandomValues(buf);
    return buf;
  });
  const out: string[] = [];
  while (out.length < opts.length) {
    // Fetch a batch at a time so rejection rarely needs a second pass.
    const batch = rand(opts.length * 2);
    for (const byte of batch) {
      if (out.length >= opts.length) break;
      const idx = unbiasedIndex(byte, cs.length);
      if (idx !== null) out.push(cs[idx]);
    }
  }
  return out.join("");
}

// Entropy in bits: length * log2(charset size). Displayed so users can see
// why length matters more than exotic symbols.
export function entropyBits(opts: PasswordOptions): number {
  const cs = charsetFor(opts);
  if (cs.length === 0) return 0;
  return opts.length * Math.log2(cs.length);
}

export function strengthLabel(bits: number): { label: string; tone: "weak" | "fair" | "strong" } {
  if (bits < 50) return { label: "weak — under 50 bits", tone: "weak" };
  if (bits < 80) return { label: "fair — modern minimum for important accounts", tone: "fair" };
  return { label: "strong — beyond practical brute-force reach", tone: "strong" };
}
