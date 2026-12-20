import { describe, it, expect } from "vitest";
import { parseHex, parseRgb, rgbToHex, rgbToHsl, hslToRgb, formatHsl } from "../colorConvertCore";

describe("parseHex", () => {
  it("parses 6-digit and 3-digit forms", () => {
    expect(parseHex("#ff8800").rgb).toEqual({ r: 255, g: 136, b: 0 });
    expect(parseHex("f80").rgb).toEqual({ r: 255, g: 136, b: 0 });
    expect(parseHex("#FFF").rgb).toEqual({ r: 255, g: 255, b: 255 });
  });

  it("rejects malformed input honestly", () => {
    expect(parseHex("#ff80").error).toMatch(/3 or 6/);
    expect(parseHex("xyz123").error).toMatch(/3 or 6/);
  });

  it("passes empty input through silently", () => {
    expect(parseHex("").error).toBeNull();
    expect(parseHex("  ").error).toBeNull();
  });
});

describe("parseRgb", () => {
  it("parses functional and bare forms", () => {
    expect(parseRgb("rgb(255, 136, 0)").rgb).toEqual({ r: 255, g: 136, b: 0 });
    expect(parseRgb("255, 136, 0").rgb).toEqual({ r: 255, g: 136, b: 0 });
  });

  it("rejects trailing garbage instead of accepting a partial parse", () => {
    expect(parseRgb("rgb(1, 2, 3)garbage").error).toMatch(/RGB input/);
    expect(parseRgb("rgb(1, 2, 3)garbage").rgb).toBeNull();
  });

  it("rejects alpha channels rather than silently discarding them", () => {
    expect(parseRgb("rgba(10, 20, 30, 0.5)").error).toMatch(/alpha/);
    expect(parseRgb("rgba(10, 20, 30, 0.5)").rgb).toBeNull();
  });

  it("rejects out-of-range channels honestly", () => {
    expect(parseRgb("rgb(300, 0, 0)").error).toMatch(/out of range/);
  });
});

describe("conversion math — CSS reference values", () => {
  it("pure red", () => {
    const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
    expect(hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(hslToRgb(hsl)).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("pure green hue 120", () => {
    expect(rgbToHsl({ r: 0, g: 255, b: 0 }).h).toBe(120);
  });

  it("pure blue hue 240", () => {
    expect(rgbToHsl({ r: 0, g: 0, b: 255 }).h).toBe(240);
  });

  it("achromatic grey has zero hue and saturation", () => {
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
  });

  it("black and white endpoints", () => {
    expect(rgbToHsl({ r: 0, g: 0, b: 0 }).l).toBe(0);
    expect(rgbToHsl({ r: 255, g: 255, b: 255 }).l).toBe(100);
  });

  it("hex round-trips through rgb", () => {
    expect(rgbToHex({ r: 255, g: 136, b: 0 })).toBe("#ff8800");
  });

  it("hsl round-trips for saturated colors within rounding", () => {
    const original = { r: 30, g: 200, b: 120 };
    const round = hslToRgb(rgbToHsl(original));
    for (const ch of ["r", "g", "b"] as const) {
      expect(Math.abs(round[ch] - original[ch])).toBeLessThanOrEqual(2);
    }
  });

  it("formatHsl produces valid CSS", () => {
    expect(formatHsl({ h: 210, s: 50, l: 40 })).toBe("hsl(210, 50%, 40%)");
  });
});
