// JSONC (JSON-with-comments, the tsconfig/vscode-settings dialect) → strict
// JSON over Microsoft's jsonc-parser — the reference implementation that
// actually parses VS Code's own config files. Hand-rolled comment stripping
// is a classic trap: // inside string values must survive, URLs in strings
// look like comments, and block comments can nest line breaks into strings.

import { parse as parseJsonc, ParseError, printParseErrorCode } from "jsonc-parser";

export interface JsoncResult {
  json?: string;
  error?: string;
}

export function jsoncToJson(input: string): JsoncResult {
  if (!input.trim()) return { error: "Paste JSONC — JSON with comments or trailing commas" };
  const errors: ParseError[] = [];
  const value = parseJsonc(input, errors, { allowTrailingComma: true, disallowComments: false });
  if (errors.length > 0) {
    const first = errors[0];
    return { error: `Invalid JSONC at offset ${first.offset}: ${printParseErrorCode(first.error)}` };
  }
  if (value === undefined) return { error: "No JSON value found" };
  // Re-serialization normalizes formatting to 2-space indent. Key order is
  // preserved except integer-like keys, which JavaScript object semantics
  // reorder numerically-first — unavoidable without a custom serializer and
  // identical to what every JSON tool does. No 'comments stripped' metric is
  // reported: counting comment tokens with a regex would count // sequences
  // inside string values — the exact trap the parser exists to avoid.
  return { json: JSON.stringify(value, null, 2) };
}
