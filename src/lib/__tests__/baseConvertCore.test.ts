import { describe, it, expect } from "vitest";
import { parseExact, toBase, convertAll } from "../baseConvertCore";

describe("parseExact", () => {
  it("parses decimal", () => {
    expect(parseExact("255", 10).value).toBe(255n);
  });

  it("parses hex with and without prefixes", () => {
    expect(parseExact("ff", 16).value).toBe(255n);
    expect(parseExact("0xff", 16).value).toBe(255n);
    expect(parseExact("#ff", 16).value).toBe(255n);
    expect(parseExact("FF", 16).value).toBe(255n);
  });

  it("parses binary and octal with prefixes", () => {
    expect(parseExact("0b1111", 2).value).toBe(15n);
    expect(parseExact("0o17", 8).value).toBe(15n);
  });

  it("is exact past 2^53 where parseInt fails", () => {
    // 0x20000000000001 = 2^53 + 1 — parseInt rounds this to 2^53
    const r = parseExact("20000000000001", 16);
    expect(r.value).toBe(9007199254740993n);
    expect(r.error).toBeNull();
  });

  it("rejects invalid digits with honest per-base messages", () => {
    expect(parseExact("2", 2).error).toMatch(/binary/);
    expect(parseExact("8", 8).error).toMatch(/octal/);
    expect(parseExact("g", 16).error).toMatch(/hexadecimal/);
  });

  it("rejects empty-after-prefix input", () => {
    expect(parseExact("0x", 16).error).toMatch(/prefix/);
  });

  it("passes empty input through silently", () => {
    expect(parseExact("", 10).error).toBeNull();
    expect(parseExact("   ", 10).error).toBeNull();
  });
});

describe("toBase / convertAll", () => {
  it("converts zero correctly in every base", () => {
    for (const b of [2, 8, 10, 16] as const) expect(toBase(0n, b)).toBe("0");
  });

  it("converts 255 into all bases", () => {
    const all = convertAll(255n);
    expect(all[2]).toBe("11111111");
    expect(all[8]).toBe("377");
    expect(all[10]).toBe("255");
    expect(all[16]).toBe("ff");
  });

  it("round-trips large values exactly", () => {
    const big = 9007199254740993n;
    const hex = toBase(big, 16);
    expect(parseExact(hex, 16).value).toBe(big);
    const bin = toBase(big, 2);
    expect(parseExact(bin, 2).value).toBe(big);
  });
});
