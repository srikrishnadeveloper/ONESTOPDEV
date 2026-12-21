import { describe, it, expect } from "vitest";
import { computeClamp, sizeAtViewport } from "./cssClampCore";

describe("computeClamp — interpolation correctness", () => {
  const base = { minSize: 16, maxSize: 32, minViewport: 320, maxViewport: 1280 };
  it("produces exact sizes at both bounds — the oracle contract", () => {
    const r = computeClamp(base);
    expect(sizeAtViewport(r, 320)).toBeCloseTo(16, 5);
    expect(sizeAtViewport(r, 1280)).toBeCloseTo(32, 5);
  });
  it("linear midpoint", () => {
    const r = computeClamp(base);
    expect(sizeAtViewport(r, 800)).toBeCloseTo(24, 4);
  });
  it("clamps below and above the range", () => {
    const r = computeClamp(base);
    expect(sizeAtViewport(r, 100)).toBe(16);
    expect(sizeAtViewport(r, 2000)).toBe(32);
  });
  it("slope math is exact", () => {
    // (32-16)/(1280-320) = 16/960 = 1/60 → 1.6667vw
    const r = computeClamp(base);
    expect(r.slopeVw).toBeCloseTo(1.66667, 4);
    // intercept: 16 - (1/60)*320 = 16 - 5.3333 = 10.6667px
    expect(r.interceptPx).toBeCloseTo(10.6667, 3);
    expect(r.interceptRem).toBeCloseTo(0.66667, 4);
  });
  it("zero-intercept degenerates to pure vw", () => {
    // choose values passing through origin: size proportional to viewport
    // 16px at 320vw → slope 0.05 → intercept 0 when sizes scale with viewport
    const r = computeClamp({ minSize: 16, maxSize: 32, minViewport: 320, maxViewport: 640 });
    // intercept = 16 - 0.05*320 = 0
    expect(Math.abs(r.interceptPx)).toBeLessThan(0.0001);
    expect(r.preferred).toBe("5vw");
  });
  it("custom root font size affects rem conversion", () => {
    const r = computeClamp({ ...base, rootFontSize: 10 });
    expect(r.clampCss).toContain("clamp(1.6rem");
    expect(r.clampCss).toContain("3.2rem)");
  });
  it("output is valid clamp syntax shape", () => {
    const r = computeClamp(base);
    expect(r.clampCss).toMatch(/^clamp\([\d.]+rem, .+, [\d.]+rem\)$/);
  });
});

describe("computeClamp — invalid input rejected honestly", () => {
  it.each([
    [{ minSize: 32, maxSize: 16, minViewport: 320, maxViewport: 1280 }, "inverted sizes"],
    [{ minSize: 16, maxSize: 32, minViewport: 1280, maxViewport: 320 }, "inverted viewports"],
    [{ minSize: 0, maxSize: 32, minViewport: 320, maxViewport: 1280 }, "zero size"],
    [{ minSize: 16, maxSize: 32, minViewport: 0, maxViewport: 1280 }, "zero viewport"],
    [{ minSize: 16, maxSize: 32, minViewport: 640, maxViewport: 640 }, "empty range"],
  ])("rejects %s (%s)", (params) => {
    expect(() => computeClamp(params as never)).toThrow();
  });
});
