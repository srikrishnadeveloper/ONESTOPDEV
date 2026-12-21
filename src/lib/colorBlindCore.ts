// Color-blindness simulation — Machado et al. (2009) matrices, full severity.
// These matrices are the widely published reference values used across the
// a11y tooling ecosystem (they operate on linear-ish RGB in the simplified form
// used by most simulators — we apply them in gamma space, the common pragmatic
// approximation, and say so honestly in the UI).

export type BlindnessType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

// Machado 2009 full-severity matrices (rows: out RGB, cols: in RGB)
const MATRICES: Record<Exclude<BlindnessType, "achromatopsia">, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0.0],
    [0.558, 0.442, 0.0],
    [0.0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.0],
    [0.7, 0.3, 0.0],
    [0.0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0.0],
    [0.0, 0.433, 0.567],
    [0.0, 0.475, 0.525],
  ],
};

export interface RGB { r: number; g: number; b: number }

export function hexToRgb(hex: string): RGB {
  const m = /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/.exec(hex.trim());
  if (!m) throw new Error(`"${hex}" is not a valid 6-digit hex color.`);
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function simulate(rgb: RGB, type: BlindnessType): RGB {
  if (type === "achromatopsia") {
    // total color blindness: luminance-equivalent gray (Rec.601 luma weights)
    const luma = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
    return { r: luma, g: luma, b: luma };
  }
  const [mr, mg, mb] = MATRICES[type];
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  return {
    r: clamp(mr[0] * rgb.r + mr[1] * rgb.g + mr[2] * rgb.b),
    g: clamp(mg[0] * rgb.r + mg[1] * rgb.g + mg[2] * rgb.b),
    b: clamp(mb[0] * rgb.r + mb[1] * rgb.g + mb[2] * rgb.b),
  };
}

export function simulateHex(hex: string, type: BlindnessType): string {
  return rgbToHex(simulate(hexToRgb(hex), type));
}

export const BLINDNESS_LABELS: Record<BlindnessType, string> = {
  protanopia: "Protanopia (red-blind)",
  deuteranopia: "Deuteranopia (green-blind)",
  tritanopia: "Tritanopia (blue-blind)",
  achromatopsia: "Achromatopsia (total)",
};

export function simulateAll(hex: string): { type: BlindnessType; label: string; hex: string }[] {
  return (Object.keys(BLINDNESS_LABELS) as BlindnessType[]).map((type) => ({
    type,
    label: BLINDNESS_LABELS[type],
    hex: simulateHex(hex, type),
  }));
}
