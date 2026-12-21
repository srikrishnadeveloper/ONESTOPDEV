import { describe, it, expect } from "vitest";
import { hexToRgb, rgbToHex, simulate, simulateHex, simulateAll } from "./colorBlindCore";

describe("hexToRgb / rgbToHex", () => {
  it("parses with and without hash", () => {
    expect(hexToRgb("#ff0000")).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb("00ff80")).toEqual({ r: 0, g: 255, b: 128 });
  });
  it("rejects malformed honestly", () => {
    expect(() => hexToRgb("#fff")).toThrow();
    expect(() => hexToRgb("gggggg")).toThrow();
    expect(() => hexToRgb("")).toThrow();
  });
  it("round-trips", () => {
    expect(rgbToHex(hexToRgb("#3a7bd5"))).toBe("#3a7bd5");
  });
});

describe("simulate — invariant-property oracles", () => {
  const types = ["protanopia", "deuteranopia", "tritanopia"] as const;

  it.each(types)("%s: neutral gray stays EXACTLY gray — rows sum to 1", (type) => {
    // critical correctness oracle: for any gray (x,x,x) the output must equal
    // (x,x,x) if and only if each matrix row sums to exactly 1
    for (const level of [0, 64, 128, 200, 255]) {
      const out = simulate({ r: level, g: level, b: level }, type);
      expect(out.r).toBeCloseTo(level, 5);
      expect(out.g).toBeCloseTo(level, 5);
      expect(out.b).toBeCloseTo(level, 5);
    }
  });

  it.each(types)("%s: outputs stay in gamut for gamut inputs", (type) => {
    for (const rgb of [
      { r: 255, g: 0, b: 0 }, { r: 0, g: 255, b: 0 }, { r: 0, g: 0, b: 255 },
      { r: 255, g: 255, b: 0 }, { r: 0, g: 255, b: 255 }, { r: 255, g: 0, b: 255 },
    ]) {
      const out = simulate(rgb, type);
      for (const v of [out.r, out.g, out.b]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(255);
      }
    }
  });

  it("protanopia/deuteranopia massively compress red-green contrast — the diagnostic signature", () => {
    // honest property: the red-green channel separation of pure red vs pure green
    // collapses from the original 255 to a fraction under red-blind simulation
    for (const type of ["protanopia", "deuteranopia"] as const) {
      const red = simulate({ r: 255, g: 0, b: 0 }, type);
      const green = simulate({ r: 0, g: 255, b: 0 }, type);
      const origRChannelDiff = 255;  // red.r - green.r in the original
      const simRChannelDiff = Math.abs(red.r - green.r);
      expect(simRChannelDiff).toBeLessThan(origRChannelDiff * 0.3);
    }
    // while tritanopia (blue-blind) keeps red-green contrast large
    const redT = simulate({ r: 255, g: 0, b: 0 }, "tritanopia");
    const greenT = simulate({ r: 0, g: 255, b: 0 }, "tritanopia");
    expect(Math.abs(redT.r - greenT.r)).toBeGreaterThan(150);
  });

  it("achromatopsia output is pure gray (r=g=b) for every input", () => {
    for (const hex of ["#ff0000", "#00ff00", "#0000ff", "#3a7bd5", "#fff200"]) {
      const out = simulate(hexToRgb(hex), "achromatopsia");
      expect(out.r).toBeCloseTo(out.g, 8);
      expect(out.g).toBeCloseTo(out.b, 8);
    }
  });

  it("achromatopsia of pure green is brighter than pure red — Rec.601 weights", () => {
    const green = simulate({ r: 0, g: 255, b: 0 }, "achromatopsia");
    const red = simulate({ r: 255, g: 0, b: 0 }, "achromatopsia");
    expect(green.r).toBeGreaterThan(red.r);
    expect(green.r).toBeCloseTo(0.587 * 255, 3);
  });

  it("tritanopia leaves the red channel nearly intact for pure red", () => {
    const out = simulate({ r: 255, g: 0, b: 0 }, "tritanopia");
    expect(out.r).toBeCloseTo(0.95 * 255, 1);
  });
});

describe("simulateHex / simulateAll", () => {
  it("produces valid hex output", () => {
    expect(simulateHex("#ff8040", "deuteranopia")).toMatch(/^#[0-9a-f]{6}$/);
  });
  it("simulateAll returns all four types with labels", () => {
    const all = simulateAll("#3a7bd5");
    expect(all).toHaveLength(4);
    expect(all.map(a => a.type)).toEqual(["protanopia", "deuteranopia", "tritanopia", "achromatopsia"]);
    expect(all.every(a => a.hex.startsWith("#"))).toBe(true);
  });
});
