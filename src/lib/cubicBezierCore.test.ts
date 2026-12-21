import { describe, it, expect } from "vitest";
import { parseBezier, evaluateAtProgress, sampleCurve, NAMED_EASINGS, formatBezier } from "./cubicBezierCore";

describe("parseBezier", () => {
  it("parses bare and wrapped forms", () => {
    expect(parseBezier("0.25, 0.1, 0.25, 1")).toEqual({ x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 });
    expect(parseBezier("cubic-bezier(0.42, 0, 0.58, 1)")).toEqual({ x1: 0.42, y1: 0, x2: 0.58, y2: 1 });
  });
  it("rejects out-of-range x honestly per CSS spec", () => {
    expect(() => parseBezier("1.5, 0, 0.5, 1")).toThrow(/between 0 and 1/);
    expect(() => parseBezier("-0.5, 0, 0.5, 1")).toThrow();
  });
  it("allows y overshoot (springy easings)", () => {
    expect(parseBezier("0.5, 1.8, 0.5, -0.5").y1).toBe(1.8);
  });
  it("rejects malformed input", () => {
    expect(() => parseBezier("")).toThrow();
    expect(() => parseBezier("ease")).toThrow();
    expect(() => parseBezier("0.1, 0.2, 0.3")).toThrow();
    expect(() => parseBezier("., ., ., .")).toThrow();
    expect(() => parseBezier("0x1, 0, 1, 1")).toThrow();
    expect(() => parseBezier("cubic-bezier(0.1, 0.2, 0.3, 0.4")).toThrow();
  });
  it("accepts CSS exponent number syntax", () => {
    expect(parseBezier("1e-1, 0, 1, 1").x1).toBeCloseTo(0.1);
  });
  it("canonical output uses CSS-required comma separators", () => {
    expect(formatBezier(parseBezier("1e-1 0 1 1"))).toBe("0.1, 0, 1, 1");
  });
});

describe("evaluateAtProgress — mathematical oracles", () => {
  it("linear is exactly the identity", () => {
    for (const x of [0, 0.13, 0.5, 0.87, 1]) {
      expect(evaluateAtProgress(NAMED_EASINGS.linear, x)).toBeCloseTo(x, 6);
    }
  });
  it("endpoints are exact for any curve", () => {
    const b = parseBezier("0.25, 0.1, 0.25, 1");
    expect(evaluateAtProgress(b, 0)).toBe(0);
    expect(evaluateAtProgress(b, 1)).toBe(1);
  });
  it("ease-in is slow at start — y < x for small x", () => {
    const b = NAMED_EASINGS["ease-in"];
    expect(evaluateAtProgress(b, 0.3)).toBeLessThan(0.3);
  });
  it("ease-out is fast at start — y > x for small x", () => {
    const b = NAMED_EASINGS["ease-out"];
    expect(evaluateAtProgress(b, 0.3)).toBeGreaterThan(0.3);
  });
  it("ease-in-out midpoint is exactly 0.5 by symmetry", () => {
    const b = NAMED_EASINGS["ease-in-out"];
    expect(evaluateAtProgress(b, 0.5)).toBeCloseTo(0.5, 5);
  });
  it("monotonic easing identity check: half-time of symmetric curves", () => {
    // for any symmetric bezier (x1,y1,x2,y2) = (a,b,1-a,1-b), y(0.5) = 0.5
    const sym = parseBezier("0.3, 0.2, 0.7, 0.8");
    expect(evaluateAtProgress(sym, 0.5)).toBeCloseTo(0.5, 4);
  });
  it("inversion converges even for extreme valid curves", () => {
    const extreme = parseBezier("0, 0, 1, 1");  // linear — identity shortcut
    expect(evaluateAtProgress(extreme, 0.42)).toBeCloseTo(0.42, 5);
    const steep = parseBezier("0.9, 0, 0.1, 1");
    const y = evaluateAtProgress(steep, 0.5);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(1);
  });
});

describe("sampleCurve", () => {
  it("produces n+1 ordered points in progress", () => {
    const pts = sampleCurve(NAMED_EASINGS.ease, 20);
    expect(pts).toHaveLength(21);
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i].x).toBeGreaterThan(pts[i - 1].x);
    }
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts[20]).toEqual({ x: 1, y: 1 });
  });
});

describe("NAMED_EASINGS match the CSS spec values", () => {
  it("ease = 0.25,0.1,0.25,1", () => {
    expect(NAMED_EASINGS.ease).toEqual({ x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 });
  });
  it("all named easings parse-valid", () => {
    for (const b of Object.values(NAMED_EASINGS)) {
      expect(b.x1).toBeGreaterThanOrEqual(0);
      expect(b.x1).toBeLessThanOrEqual(1);
      expect(b.x2).toBeGreaterThanOrEqual(0);
      expect(b.x2).toBeLessThanOrEqual(1);
    }
  });
});
