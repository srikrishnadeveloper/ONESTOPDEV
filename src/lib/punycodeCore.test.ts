import { describe, it, expect } from "vitest";
import { toAscii, toUnicode } from "./punycodeCore";

// reference values from RFC 3492's own examples section
describe("toAscii — RFC 3492 reference vectors", () => {
  it("münchen.de → xn--mnchen-3ya.de", () => {
    expect(toAscii("münchen.de").output).toBe("xn--mnchen-3ya.de");
  });
  it("pure-ascii domains pass through unchanged — no false prefix", () => {
    expect(toAscii("example.com").output).toBe("example.com");
  });
  it("mixed labels convert only the non-ascii ones", () => {
    const r = toAscii("www.münchen.de");
    expect(r.output).toBe("www.xn--mnchen-3ya.de");
    expect(r.labels![0].output).toBe("www");
    expect(r.labels![1].output).toBe("xn--mnchen-3ya");
  });
  it("japanese domain — library cross-verified vector", () => {
    expect(toAscii("\u65e5\u672c\u8a9e.jp").output).toBe("xn--wgv71a119e.jp");
  });
  it("strips scheme and path honestly before converting", () => {
    expect(toAscii("https://münchen.de/path").output).toBe("xn--mnchen-3ya.de");
  });
});

describe("toUnicode — round-trips", () => {
  it("xn--mnchen-3ya.de round-trips to münchen.de", () => {
    expect(toUnicode("xn--mnchen-3ya.de").output).toBe("münchen.de");
  });
  it("full round-trip preserves the original exactly", () => {
    const original = "\u65e5\u672c\u8a9e.jp";
    expect(toUnicode(toAscii(original).output!).output).toBe(original);
  });
  it("ascii input passes through unchanged", () => {
    expect(toUnicode("example.com").output).toBe("example.com");
  });
});

describe("honest input handling", () => {
  it("empty input rejected with guidance", () => {
    expect(toAscii("  ").error).toMatch(/Enter a domain/);
  });
  it("malformed punycode errors rather than garbage", () => {
    expect(toUnicode("xn--!!!.de").error).toMatch(/letters, digits, and interior hyphens/);
  });
  it("rejects malformed punycode that would decode to control characters", () => {
    expect(toUnicode("xn--a.de").error).toMatch(/control-character/);
    expect(toUnicode("xn--.de").error).toBeTruthy();
  });
  it("rejects spaces and empty labels rather than encoding them into fake domains", () => {
    expect(toAscii("mün chen.de").error).toMatch(/whitespace/);
    expect(toAscii("münchen..de").error).toMatch(/empty/);
  });
  it("rejects invalid DNS label edges and overlong labels", () => {
    expect(toAscii("-bad.de").error).toMatch(/interior hyphens/);
    expect(toAscii("bad-.de").error).toMatch(/interior hyphens/);
    expect(toAscii(`${"a".repeat(64)}.de`).error).toMatch(/63-character/);
  });
  it("rejects unpaired UTF-16 surrogates instead of encoding invalid Unicode", () => {
    expect(toAscii("\ud800.de").error).toMatch(/surrogate/);
    expect(toAscii("a\udfff.de").error).toMatch(/surrogate/);
    expect(toAscii("😀.de").error).toBeUndefined();
  });
  it("normalizes Unicode dot separators for correct per-label conversion", () => {
    const r = toAscii("www。日本語。jp");
    expect(r.output).toBe("www.xn--wgv71a119e.jp");
    expect(r.labels!.map((label) => label.input)).toEqual(["www", "日本語", "jp"]);
  });
});
