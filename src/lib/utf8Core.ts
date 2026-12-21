// UTF-8/UTF-16 encoding inspection — exact byte-level analysis, no approximations.

export interface CodepointInfo {
  char: string;
  codePoint: number;
  codePointHex: string;
  utf8Bytes: number[];
  utf16Units: number[];
  isAstral: boolean;
  utf8ByteCount: number;
}

// Encode one code point to UTF-8 bytes — implemented by hand so the tests
// cross-check it against the platform TextEncoder (independent oracle).
export function encodeUtf8Manual(codePoint: number): number[] {
  if (codePoint < 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
    throw new Error(`U+${codePoint.toString(16)} is not a valid Unicode scalar value.`);
  }
  if (codePoint < 0x80) return [codePoint];
  if (codePoint < 0x800) {
    return [
      0xc0 | (codePoint >> 6),
      0x80 | (codePoint & 0x3f),
    ];
  }
  if (codePoint < 0x10000) {
    return [
      0xe0 | (codePoint >> 12),
      0x80 | ((codePoint >> 6) & 0x3f),
      0x80 | (codePoint & 0x3f),
    ];
  }
  return [
    0xf0 | (codePoint >> 18),
    0x80 | ((codePoint >> 12) & 0x3f),
    0x80 | ((codePoint >> 6) & 0x3f),
    0x80 | (codePoint & 0x3f),
  ];
}

// Per-codepoint breakdown of a string — iterates by code point, not UTF-16 unit.
export function analyzeString(input: string): CodepointInfo[] {
  const encoder = new TextEncoder();
  return [...input].map((char) => {
    const cp = char.codePointAt(0)!;
    const utf16: number[] = [];
    for (let i = 0; i < char.length; i++) utf16.push(char.charCodeAt(i));
    return {
      char,
      codePoint: cp,
      codePointHex: "U+" + cp.toString(16).toUpperCase().padStart(4, "0"),
      utf8Bytes: [...encoder.encode(char)],
      utf16Units: utf16,
      isAstral: cp > 0xffff,
      utf8ByteCount: encoder.encode(char).length,
    };
  });
}

export function totalUtf8Bytes(input: string): number {
  return new TextEncoder().encode(input).length;
}

export function formatBytes(bytes: number[]): string {
  return bytes.map((b) => "0x" + b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
}

export function formatBinary(bytes: number[]): string {
  return bytes.map((b) => b.toString(2).padStart(8, "0")).join(" ");
}
