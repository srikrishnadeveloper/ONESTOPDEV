import { describe, it, expect } from "vitest";
import { encodeUrl, decodeUrl, roundTrip } from "../urlCodecCore";

describe("encodeUrl modes", () => {
  it("component mode escapes structural characters", () => {
    expect(encodeUrl("a=b&c=d", "component")).toBe("a%3Db%26c%3Dd");
  });

  it("full-url mode preserves structural characters", () => {
    expect(encodeUrl("https://x.com/?a=b&c=d", "full-url")).toBe("https://x.com/?a=b&c=d");
  });

  it("both modes escape spaces and unicode", () => {
    expect(encodeUrl("a b", "component")).toBe("a%20b");
    expect(encodeUrl("a b", "full-url")).toBe("a%20b");
    expect(encodeUrl("héllo", "component")).toBe("h%C3%A9llo");
  });
});

describe("decodeUrl honesty", () => {
  it("decodes valid input", () => {
    expect(decodeUrl("a%20b").output).toBe("a b");
    expect(decodeUrl("h%C3%A9llo").output).toBe("héllo");
  });

  it("rejects a lone percent sign honestly", () => {
    const r = decodeUrl("100%");
    expect(r.error).toMatch(/Malformed/);
    expect(r.output).toBe("");
  });

  it("rejects truncated hex sequences", () => {
    expect(decodeUrl("%4").error).toMatch(/Malformed/);
    expect(decodeUrl("%zz").error).toMatch(/Malformed/);
  });

  it("rejects invalid UTF-8 byte sequences", () => {
    // %FF is never valid UTF-8
    const r = decodeUrl("%FF");
    expect(r.error).toBeTruthy();
  });

  it("passes empty input through without error", () => {
    expect(decodeUrl("").error).toBeNull();
  });

  it("treats plain text as valid (nothing to decode)", () => {
    expect(decodeUrl("hello world").output).toBe("hello world");
  });
});

describe("round-trip integrity", () => {
  const samples = [
    "simple",
    "with spaces & symbols=!",
    "unicode héllo wörld ñ",
    "https://example.com/path?q=1&r=2#frag",
    "emoji 🚀 test",
  ];
  for (const s of samples) {
    it(`round-trips in component mode: ${JSON.stringify(s.slice(0, 20))}`, () => {
      expect(roundTrip(s, "component")).toBe(true);
    });
  }
});
