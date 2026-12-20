import { describe, it, expect } from "vitest";
import {
  generatePassword, validateOptions, entropyBits, strengthLabel,
  charsetFor, unbiasedIndex, DEFAULT_OPTIONS, MIN_LENGTH, MAX_LENGTH,
} from "../passwordCore";

describe("passwordCore validation", () => {
  it("rejects out-of-range lengths honestly", () => {
    expect(validateOptions({ ...DEFAULT_OPTIONS, length: MIN_LENGTH - 1 })).toMatch(/between/);
    expect(validateOptions({ ...DEFAULT_OPTIONS, length: MAX_LENGTH + 1 })).toMatch(/between/);
    expect(validateOptions({ ...DEFAULT_OPTIONS, length: 20.5 })).toMatch(/whole number/);
  });

  it("rejects an empty charset", () => {
    const none = { length: 20, uppercase: false, lowercase: false, digits: false, symbols: false };
    expect(validateOptions(none)).toMatch(/at least one/);
    expect(() => generatePassword(none)).toThrow();
  });

  it("accepts the defaults", () => {
    expect(validateOptions(DEFAULT_OPTIONS)).toBeNull();
  });
});

describe("passwordCore generation", () => {
  it("generates the requested length", () => {
    expect(generatePassword(DEFAULT_OPTIONS)).toHaveLength(20);
    expect(generatePassword({ ...DEFAULT_OPTIONS, length: 64 })).toHaveLength(64);
  });

  it("uses only characters from the selected sets", () => {
    const digitsOnly = { length: 40, uppercase: false, lowercase: false, digits: true, symbols: false };
    expect(generatePassword(digitsOnly)).toMatch(/^[0-9]{40}$/);
    const lowerOnly = { length: 40, uppercase: false, lowercase: true, digits: false, symbols: false };
    expect(generatePassword(lowerOnly).match(/^[a-z]{40}$/)).toBeTruthy();
  });

  it("produces distinct passwords across calls (entropy is real)", () => {
    const a = generatePassword(DEFAULT_OPTIONS);
    const b = generatePassword(DEFAULT_OPTIONS);
    expect(a).not.toBe(b);
  });

  it("honors an injected deterministic source for testability", () => {
    let counter = 0;
    const deterministic = (n: number) => {
      const buf = new Uint8Array(n);
      for (let i = 0; i < n; i++) buf[i] = (counter++ * 7) % 256;
      return buf;
    };
    const pw = generatePassword({ ...DEFAULT_OPTIONS, length: 10 }, deterministic);
    expect(pw).toHaveLength(10);
    const cs = charsetFor(DEFAULT_OPTIONS);
    for (const ch of pw) expect(cs).toContain(ch);
  });
});

describe("unbiasedIndex rejection sampling", () => {
  it("rejects bytes in the biased tail", () => {
    // max = 10: limit = floor(256/10)*10 = 250; bytes 250-255 must be rejected
    expect(unbiasedIndex(249, 10)).toBe(9);
    expect(unbiasedIndex(250, 10)).toBeNull();
    expect(unbiasedIndex(255, 10)).toBeNull();
  });

  it("maps in-range bytes uniformly", () => {
    expect(unbiasedIndex(0, 10)).toBe(0);
    expect(unbiasedIndex(100, 10)).toBe(0); // 100 % 10
    expect(unbiasedIndex(107, 10)).toBe(7);
  });

  it("never rejects when max is a power of two", () => {
    for (const byte of [0, 127, 200, 255]) {
      expect(unbiasedIndex(byte, 16)).toBe(byte % 16);
    }
  });
});

describe("entropy math", () => {
  it("computes length * log2(charset size)", () => {
    // lowercase only: 26 chars, length 10 → 10 * log2(26) ≈ 47.0
    const lower = { length: 10, uppercase: false, lowercase: true, digits: false, symbols: false };
    expect(entropyBits(lower)).toBeCloseTo(10 * Math.log2(26), 5);
  });

  it("defaults land in strong territory", () => {
    expect(entropyBits(DEFAULT_OPTIONS)).toBeGreaterThan(80);
    expect(strengthLabel(entropyBits(DEFAULT_OPTIONS)).tone).toBe("strong");
  });

  it("short simple passwords are labeled weak", () => {
    const weak = { length: 8, uppercase: false, lowercase: true, digits: false, symbols: false };
    expect(strengthLabel(entropyBits(weak)).tone).toBe("weak");
  });
});
