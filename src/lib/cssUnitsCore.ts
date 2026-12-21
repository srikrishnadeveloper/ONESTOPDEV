// CSS length-unit conversion. Absolute units convert exactly per the CSS spec
// (96px per inch); relative units need context (root font size, viewport,
// container) which the UI supplies.

// How many of each unit fit in one inch. CSS anchors everything to 96px/in.
export const ABSOLUTE_PER_INCH: Record<string, number> = {
  px: 96,
  in: 1,
  cm: 2.54,
  mm: 25.4,
  pt: 72,
  pc: 6,
};

export type AbsoluteUnit = keyof typeof ABSOLUTE_PER_INCH;

export function convertAbsolute(value: number, from: string, to: string): number | null {
  if (!Number.isFinite(value)) return null;
  const fromFactor = ABSOLUTE_PER_INCH[from];
  const toFactor = ABSOLUTE_PER_INCH[to];
  if (fromFactor === undefined || toFactor === undefined) return null;
  // via inches: value / fromFactor * toFactor... careful direction:
  // units-per-inch: 96px per inch. value[inches] = value / perInch[from].
  return (value / fromFactor) * toFactor;
}

export function pxToRem(px: number, rootFontSize = 16): number | null {
  if (!Number.isFinite(px) || !Number.isFinite(rootFontSize) || rootFontSize <= 0) return null;
  return px / rootFontSize;
}

export function remToPx(rem: number, rootFontSize = 16): number | null {
  if (!Number.isFinite(rem) || !Number.isFinite(rootFontSize) || rootFontSize <= 0) return null;
  return rem * rootFontSize;
}

export function pxToViewport(px: number, viewportSize: number): number | null {
  if (!Number.isFinite(px) || !Number.isFinite(viewportSize) || viewportSize <= 0) return null;
  return (px / viewportSize) * 100; // vw/vh percent value
}

export function viewportToPx(vw: number, viewportSize: number): number | null {
  if (!Number.isFinite(vw) || !Number.isFinite(viewportSize) || viewportSize <= 0) return null;
  return (vw / 100) * viewportSize;
}

// Rounded for display: enough precision to be useful, not noisy.
export function roundDisplay(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
