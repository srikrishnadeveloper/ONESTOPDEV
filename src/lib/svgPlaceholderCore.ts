// SVG placeholder generation — deterministic output, no parsing. The one
// correctness trap in this category is XML escaping: user text lands inside
// the SVG document, and unescaped & or < produces broken or injectable markup.

export interface PlaceholderOptions {
  width: number;
  height: number;
  background: string; // #rrggbb
  foreground: string; // #rrggbb
  text?: string;      // default: "WxH"
  fontSize?: number;
}

export interface PlaceholderResult {
  svg?: string;
  dataUri?: string;
  error?: string;
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function isHex(c: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(c);
}

export function buildPlaceholder(opts: PlaceholderOptions): PlaceholderResult {
  const { width, height, background, foreground } = opts;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { error: "Width and height must be positive numbers" };
  }
  if (width > 10000 || height > 10000) return { error: "Dimensions cap at 10000px — larger placeholders belong in real assets" };
  if (!isHex(background)) return { error: "Background must be #rrggbb hex" };
  if (!isHex(foreground)) return { error: "Foreground must be #rrggbb hex" };
  const text = opts.text ?? `${width}×${height}`;
  if (text.length > 120) return { error: "Text caps at 120 characters" };
  const fontSize = opts.fontSize && opts.fontSize > 0 ? opts.fontSize : Math.max(10, Math.min(width, height) / 8);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${background.toLowerCase()}"/><text x="50%" y="50%" fill="${foreground.toLowerCase()}" font-family="system-ui, sans-serif" font-size="${Math.round(fontSize)}" text-anchor="middle" dominant-baseline="central">${escapeXml(text)}</text></svg>`;
  // Data URIs for SVG must be UTF-8 percent-encoded, not base64-mangled:
  // base64 of non-Latin-1 text corrupts, and btoa throws on astral input.
  // encodeURIComponent deliberately leaves ' ( ) ! ~ * unescaped — fine in an
  // HTML attribute, but quotes and parens terminate CSS url() tokens, so a
  // user pasting the URI into a stylesheet gets a broken or truncated image.
  const dataUri = `data:image/svg+xml,${encodeURIComponent(svg)
    .replace(/'/g, "%27")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29")}`;
  return { svg, dataUri };
}
