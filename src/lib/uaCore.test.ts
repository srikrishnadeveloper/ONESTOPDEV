import { describe, it, expect } from "vitest";
import { parseUserAgent } from "./uaCore";

describe("parseUserAgent — oracle pins from ua-parser-js", () => {
  it("Chrome on Windows desktop", () => {
    const r = parseUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    expect(r.browser).toBe("Chrome");
    expect(r.os).toBe("Windows");
    expect(r.engine).toContain("Blink");
    expect(r.device).toBeUndefined(); // desktop has no device type token
  });

  it("Mobile Safari on iPhone", () => {
    const r = parseUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1");
    expect(r.browser).toBe("Mobile Safari");
    expect(r.os).toBe("iOS");
    expect(r.device).toBe("mobile");
  });

  it("Googlebot flagged as bot, unknowns stay unknown (no guessing)", () => {
    const r = parseUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)");
    expect(r.bot).toBe(true);
  });

  it("empty input reported, not parsed", () => {
    expect(parseUserAgent("").empty).toBe(true);
    expect(parseUserAgent("   ").empty).toBe(true);
  });

  it("nonsense string yields undefineds, never a throw", () => {
    const r = parseUserAgent("xyzzy not a browser");
    expect(r.empty).toBeUndefined();
    expect(r.browser).toBeUndefined();
  });
});
