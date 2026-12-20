// WCAG 2.x contrast ratio computation — pure color math.
// Ratio = (L1 + 0.05) / (L2 + 0.05) over relative luminance.

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(input: string): RgbColor {
  const hex = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return {
      r: parseInt(hex[0] + hex[0], 16),
      g: parseInt(hex[1] + hex[1], 16),
      b: parseInt(hex[2] + hex[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }
  throw new Error('Enter a hex color like #1a2b3c or #abc');
}

function channelLuminance(c: number): number {
  const srgb = c / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance({ r, g, b }: RgbColor): number {
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(a: RgbColor, b: RgbColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastVerdict {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  aaUi: boolean;
}

export function evaluateContrast(ratio: number): ContrastVerdict {
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    aaUi: ratio >= 3,
  };
}

// Suggest the nearest simple black/white fallback when a pair fails —
// honest guidance beats a bare fail.
export function suggestFallback(foreground: RgbColor): 'black' | 'white' {
  const black = contrastRatio(foreground, { r: 0, g: 0, b: 0 });
  const white = contrastRatio(foreground, { r: 255, g: 255, b: 255 });
  return black >= white ? 'black' : 'white';
}
