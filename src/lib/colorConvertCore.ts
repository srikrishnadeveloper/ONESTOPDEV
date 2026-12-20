// Color format conversion between hex, rgb and hsl. The HSL math follows the
// CSS Color 4 definitions; rounding is explicit so displayed values round-trip
// as closely as integer channels allow (and the honest residual error is what
// it is — lossless conversion between integer rgb and hsl is not always exact).

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface ParseResult {
  rgb: Rgb | null;
  error: string | null;
}

export function parseHex(input: string): ParseResult {
  const text = input.trim().replace(/^#/, "");
  if (text.length === 0) return { rgb: null, error: null };
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(text)) {
    return { rgb: null, error: "Hex colors are 3 or 6 hex digits — e.g. #f80 or #ff8800." };
  }
  const full = text.length === 3 ? text.split("").map((c) => c + c).join("") : text;
  return {
    rgb: {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    },
    error: null,
  };
}

export function parseRgb(input: string): ParseResult {
  const text = input.trim();
  if (/^rgba\(/i.test(text)) {
    return { rgb: null, error: "RGBA includes an alpha channel, which hex and opaque HSL output cannot represent honestly — convert the opaque RGB channels first." };
  }
  const m = text.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i)
    ?? text.match(/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/);
  if (!m) {
    if (text.length === 0) return { rgb: null, error: null };
    return { rgb: null, error: "RGB input looks like 'rgb(255, 136, 0)' or '255, 136, 0'." };
  }
  const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
  for (const [name, v] of [["red", r], ["green", g], ["blue", b]] as const) {
    if (v > 255) return { rgb: null, error: `${name} channel ${v} is out of range — channels run 0-255.` };
  }
  return { rgb: { r, g, b }, error: null };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0));
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360 / 360, sn = s / 100, ln = l / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  return {
    r: Math.round(hue(hn + 1 / 3) * 255),
    g: Math.round(hue(hn) * 255),
    b: Math.round(hue(hn - 1 / 3) * 255),
  };
}

export function formatRgb({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl({ h, s, l }: Hsl): string {
  return `hsl(${h}, ${s}%, ${l}%)`;
}
