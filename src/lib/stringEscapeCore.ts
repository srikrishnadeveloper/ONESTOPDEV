// Escape/unescape text for use inside JS/JSON string literals and regex literals.
// Round-trip is lossless by design; malformed escape input is rejected, never guessed.

const CONTROL_ESCAPES: Record<number, string> = {
  0x08: "\\b", 0x09: "\\t", 0x0a: "\\n", 0x0c: "\\f", 0x0d: "\\r", 0x0b: "\\u000b",
};

// Escape `input` so that embedding the result in a `quote`-delimited JS/JSON string
// literal reproduces the input exactly. escapeUnicode additionally escapes non-ASCII.
export function escapeString(input: string, quote: '"' | "'" | "`" = '"', escapeUnicode = false): string {
  let out = "";
  const chars = [...input];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cp = ch.codePointAt(0)!;
    if (ch === "\\") { out += "\\\\"; continue; }
    if (ch === quote) { out += "\\" + ch; continue; }
    if (quote === "`" && ch === "$" && chars[i + 1] === "{") { out += "\\$"; continue; }
    if (cp in CONTROL_ESCAPES) { out += CONTROL_ESCAPES[cp]; continue; }
    if (cp < 0x20 || cp === 0x7f) {
      out += "\\u" + cp.toString(16).padStart(4, "0");
      continue;
    }
    if (escapeUnicode && cp > 0x7e) {
      if (cp > 0xffff) {
        // emit as surrogate pair so the output is valid even in pre-ES2015 contexts
        const v = cp - 0x10000;
        out += "\\u" + (0xd800 + (v >> 10)).toString(16) + "\\u" + (0xdc00 + (v & 0x3ff)).toString(16);
      } else {
        out += "\\u" + cp.toString(16).padStart(4, "0");
      }
      continue;
    }
    out += ch;
  }
  return out;
}

// Parse the escape sequences of a JS/JSON string-literal body back to raw text.
// Throws on malformed input: dangling backslash, unknown escape letter,
// truncated or non-hex \u sequences. Lone surrogates are preserved (lossless),
// matching what the JS engine itself does for such literals.
export function unescapeString(input: string): string {
  let out = "";
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch !== "\\") { out += ch; i++; continue; }
    if (i + 1 >= input.length) {
      throw new Error("Dangling backslash at end of input — not a valid escape sequence.");
    }
    const esc = input[i + 1];
    const simple: Record<string, string> = {
      "\\": "\\", '"': '"', "'": "'", "`": "`", "/": "/", "$": "$",
      b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", v: "\v", "0": "\0",
    };
    if (esc === "0" && /[0-9]/.test(input[i + 2] ?? "")) {
      throw new Error("Invalid \\0 escape — a null escape may not be followed by another digit in modern JS/JSON strings.");
    }
    if (esc in simple) { out += simple[esc]; i += 2; continue; }
    if (esc === "u") {
      // \u{...} ES2015 form
      if (input[i + 2] === "{") {
        const close = input.indexOf("}", i + 3);
        if (close === -1) throw new Error("Unclosed \\u{...} escape — missing '}'.");
        const hex = input.slice(i + 3, close);
        if (!/^[0-9a-fA-F]{1,6}$/.test(hex)) {
          throw new Error(`Invalid \\u{${hex}} — expected 1-6 hex digits.`);
        }
        const cp = parseInt(hex, 16);
        if (cp > 0x10ffff) {
          throw new Error(`\\u{${hex}} is above U+10FFFF — not a valid Unicode code point.`);
        }
        out += String.fromCodePoint(cp);
        i = close + 1;
        continue;
      }
      const hex = input.slice(i + 2, i + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
        throw new Error(`Invalid \\u${hex} — expected exactly 4 hex digits.`);
      }
      out += String.fromCharCode(parseInt(hex, 16));
      i += 6;
      continue;
    }
    if (esc === "x") {
      const hex = input.slice(i + 2, i + 4);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
        throw new Error(`Invalid \\x${hex} — expected exactly 2 hex digits.`);
      }
      out += String.fromCharCode(parseInt(hex, 16));
      i += 4;
      continue;
    }
    throw new Error(`Unknown escape sequence \\${esc} — not valid in JS/JSON string literals.`);
  }
  return out;
}

// Escape text for embedding in a regex literal so it matches itself literally.
export function escapeRegex(input: string): string {
  return input.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
}

// Build the full string literal (with surrounding quotes) for embedding in code.
export function toStringLiteral(input: string, quote: '"' | "'" | "`" = '"', escapeUnicode = false): string {
  return quote + escapeString(input, quote, escapeUnicode) + quote;
}
