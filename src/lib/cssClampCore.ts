// CSS clamp() fluid sizing math — the linear interpolation between two viewport
// widths, expressed as a preferred value mixing vw and absolute units.
// Reference technique: the fluid-typography slope/intercept form widely documented
// (y = minSize + slope × (viewport − minViewport)).

export interface ClampParams {
  minSize: number;       // px
  maxSize: number;       // px
  minViewport: number;   // px
  maxViewport: number;   // px
  rootFontSize?: number; // px per rem, default 16
}

export interface ClampResult {
  minPx: number;
  maxPx: number;
  slopeVw: number;       // vw coefficient in the preferred value
  interceptPx: number;   // absolute part of preferred value, px
  interceptRem: number;
  preferred: string;     // e.g. "1rem + 2vw"
  clampCss: string;      // full declaration value
}

export function computeClamp(p: ClampParams): ClampResult {
  const root = p.rootFontSize ?? 16;
  if (!(p.minViewport > 0) || !(p.maxViewport > 0)) {
    throw new Error("Viewport widths must be positive pixel values.");
  }
  if (p.minViewport >= p.maxViewport) {
    throw new Error("Minimum viewport must be smaller than maximum viewport — the interpolation range would be empty.");
  }
  if (!(p.minSize > 0) || !(p.maxSize > 0)) {
    throw new Error("Sizes must be positive pixel values.");
  }
  if (p.minSize >= p.maxSize) {
    throw new Error("Minimum size must be smaller than maximum size — for shrinking fluid type, swap the sizes.");
  }
  const slope = (p.maxSize - p.minSize) / (p.maxViewport - p.minViewport);
  const interceptPx = p.minSize - slope * p.minViewport;
  const slopeVw = slope * 100;
  const interceptRem = interceptPx / root;

  const fmt = (n: number) => {
    const r = Math.round(n * 10000) / 10000;
    return String(r);
  };
  // preferred value: use vw + rem when intercept is nonzero, pure vw if it is exactly 0
  let preferred: string;
  if (Math.abs(interceptPx) < 0.0001) {
    preferred = `${fmt(slopeVw)}vw`;
  } else if (interceptRem > 0) {
    preferred = `${fmt(interceptRem)}rem + ${fmt(slopeVw)}vw`;
  } else {
    preferred = `${fmt(interceptRem)}rem + ${fmt(slopeVw)}vw`;  // negative rem is still honest math
  }
  const minRem = p.minSize / root;
  const maxRem = p.maxSize / root;
  const clampCss = `clamp(${fmt(minRem)}rem, ${preferred}, ${fmt(maxRem)}rem)`;
  return {
    minPx: p.minSize,
    maxPx: p.maxSize,
    slopeVw,
    interceptPx,
    interceptRem,
    preferred,
    clampCss,
  };
}

// What size does this clamp actually produce at a given viewport width? — the
// verification oracle: at minViewport must be exactly minSize, at maxViewport
// exactly maxSize, clamped outside.
export function sizeAtViewport(result: ClampResult, viewportPx: number): number {
  const slope = result.slopeVw / 100;
  const fluid = result.interceptPx + slope * viewportPx;
  return Math.min(result.maxPx, Math.max(result.minPx, fluid));
}
