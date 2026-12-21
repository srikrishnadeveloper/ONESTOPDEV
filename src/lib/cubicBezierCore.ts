// CSS cubic-bezier(x1,y1,x2,y2) evaluation — the timing-function math.
// x1/x2 must lie in [0,1] per the CSS spec; y may overshoot (that's what
// makes springy easings possible). Inversion (progress x → parameter t) uses
// Newton-Raphson with bisection fallback — the standard robust hybrid.

export interface Bezier {
  x1: number; y1: number;
  x2: number; y2: number;
}

const CSS_NUMBER_RE = /^[+-]?(?:\d+|\d*\.\d+)(?:[eE][+-]?\d+)?$/;

export function parseBezier(input: string): Bezier {
  const invalid = () => new Error(`"${input}" is not a valid cubic-bezier — expected four numbers like 0.25, 0.1, 0.25, 1.`);
  let body = input.trim();
  if (/^cubic-bezier\s*\(/i.test(body)) {
    const wrapped = /^cubic-bezier\s*\((.*)\)\s*$/is.exec(body);
    if (!wrapped) throw invalid();
    body = wrapped[1].trim();
  } else if (/[()]/.test(body)) {
    throw invalid();
  }
  const parts = body.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 4 || parts.some(part => !CSS_NUMBER_RE.test(part))) throw invalid();
  const [x1, y1, x2, y2] = parts.map(Number);
  if ([x1, x2].some(v => v < 0 || v > 1)) {
    throw new Error("x values must be between 0 and 1 in CSS cubic-bezier (y values may overshoot freely).");
  }
  return { x1, y1, x2, y2 };
}

export function formatBezier(b: Bezier): string {
  return [b.x1, b.y1, b.x2, b.y2].map(String).join(", ");
}

function sample(b: Bezier, t: number): { x: number; y: number } {
  const u = 1 - t;
  // cubic Bernstein polynomials with endpoints (0,0) and (1,1)
  const x = 3 * u * u * t * b.x1 + 3 * u * t * t * b.x2 + t * t * t;
  const y = 3 * u * u * t * b.y1 + 3 * u * t * t * b.y2 + t * t * t;
  return { x, y };
}

// Solve x(t) = x for t, then return y(t) — what CSS animation-progress means.
export function evaluateAtProgress(b: Bezier, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // endpoints are the identity easing shortcut
  if (b.x1 === b.y1 && b.x2 === b.y2) return x;
  let t = x;  // initial guess
  // Newton-Raphson iterations
  for (let i = 0; i < 8; i++) {
    const u = 1 - t;
    const xEst = 3 * u * u * t * b.x1 + 3 * u * t * t * b.x2 + t * t * t;
    const err = xEst - x;
    if (Math.abs(err) < 1e-7) return sample(b, t).y;
    // derivative of x(t)
    const dx = 3 * u * u * b.x1 + 6 * u * t * (b.x2 - b.x1) + 3 * t * t * (1 - b.x2);
    if (Math.abs(dx) < 1e-7) break;  // fall to bisection
    t -= err / dx;
    if (t < 0 || t > 1) break;  // fell out of range — bisection
  }
  // bisection fallback
  let lo = 0, hi = 1;
  t = x;
  for (let i = 0; i < 40; i++) {
    const cur = sample(b, t).x;
    if (Math.abs(cur - x) < 1e-7) break;
    if (cur < x) lo = t; else hi = t;
    t = (lo + hi) / 2;
  }
  return sample(b, t).y;
}

// Sample the curve for rendering — n+1 points of (x, y) at even progress.
export function sampleCurve(b: Bezier, n = 50): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    pts.push({ x, y: evaluateAtProgress(b, x) });
  }
  return pts;
}

// Named CSS easing presets — exact spec values.
export const NAMED_EASINGS: Record<string, Bezier> = {
  linear: { x1: 0, y1: 0, x2: 1, y2: 1 },
  ease: { x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 },
  "ease-in": { x1: 0.42, y1: 0, x2: 1, y2: 1 },
  "ease-out": { x1: 0, y1: 0, x2: 0.58, y2: 1 },
  "ease-in-out": { x1: 0.42, y1: 0, x2: 0.58, y2: 1 },
};
