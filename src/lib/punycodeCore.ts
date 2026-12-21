// IDN/punycode conversion over the userland punycode RFC 3492 implementation.
// The library intentionally implements conversion primitives, not full IDNA
// registration-policy validation; we still apply structural DNS checks so
// malformed/free-form input cannot produce spaces, empty labels, overlong
// labels, or control characters masquerading as successful conversions.

import { toASCII as punyToASCII, toUnicode as punyToUnicode } from "punycode/punycode.es6.js";

export interface ConversionResult {
  output?: string;
  error?: string;
  labels?: { input: string; output: string }[];
}

const ASCII_LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const WHITESPACE = /\s/;

function hasControlOrWhitespace(value: string): boolean {
  for (const char of value) {
    const codepoint = char.codePointAt(0)!;
    if (WHITESPACE.test(char) || codepoint <= 0x1f || (codepoint >= 0x7f && codepoint <= 0x9f)) return true;
  }
  return false;
}

function hasNonAscii(value: string): boolean {
  for (const char of value) {
    if (char.codePointAt(0)! > 0x7f) return true;
  }
  return false;
}

function hasUnpairedSurrogate(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return true;
      i++;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

function validateAsciiDomain(output: string): string | undefined {
  if (output.length > 253) return "Converted domain exceeds the 253-character DNS limit";
  const labels = output.split(".");
  if (labels.some((label) => label.length === 0)) return "Domain labels cannot be empty";
  if (labels.some((label) => label.length > 63)) return "A converted label exceeds the 63-character DNS limit";
  if (labels.some((label) => !ASCII_LABEL.test(label))) {
    return "Converted ASCII labels may contain only letters, digits, and interior hyphens";
  }
  return undefined;
}

function structuralInputError(input: string): string | undefined {
  if (hasControlOrWhitespace(input)) return "Domain names cannot contain whitespace or control characters";
  if (hasUnpairedSurrogate(input)) return "Domain names cannot contain unpaired UTF-16 surrogate characters";
  if (input.split(".").some((label) => label.length === 0)) return "Domain labels cannot be empty";
  return undefined;
}

function labelBreakdown(input: string, output: string) {
  return input.split(".").map((label, i) => ({ input: label, output: output.split(".")[i] ?? "" }));
}

export function toAscii(domain: string): ConversionResult {
  const trimmed = domain
    .trim()
    .replace(/^https?:\/\//, "")
    .split(/[/?#]/)[0]
    .replace(/[\u3002\uff0e\uff61]/g, ".");
  if (!trimmed) return { error: "Enter a domain name (e.g. münchen.de)" };
  const inputError = structuralInputError(trimmed);
  if (inputError) return { error: inputError };
  try {
    const output = punyToASCII(trimmed);
    const invalid = validateAsciiDomain(output);
    if (invalid) return { error: invalid };
    return { output, labels: labelBreakdown(trimmed, output) };
  } catch (e) {
    return { error: `Cannot convert: ${(e as Error).message}` };
  }
}

export function toUnicode(ascii: string): ConversionResult {
  const trimmed = ascii.trim();
  if (!trimmed) return { error: "Enter a punycode domain (e.g. xn--mnchen-3ya.de)" };
  const inputError = structuralInputError(trimmed);
  if (inputError) return { error: inputError };
  const invalidInput = validateAsciiDomain(trimmed);
  if (invalidInput) return { error: invalidInput };
  try {
    const output = punyToUnicode(trimmed);
    if (hasControlOrWhitespace(output) || hasUnpairedSurrogate(output) || output.split(".").some((label) => label.length === 0)) {
      return { error: "Malformed punycode: decoded output contains empty, whitespace, surrogate, or control-character labels" };
    }

    // A syntactically valid xn-- label must round-trip through ASCII and decode
    // to at least one non-ASCII character. This rejects labels such as xn--a
    // that decode to control bytes instead of pretending they are valid IDNs.
    const inputLabels = trimmed.split(".");
    const outputLabels = output.split(".");
    for (let i = 0; i < inputLabels.length; i++) {
      const inputLabel = inputLabels[i];
      if (!/^xn--/i.test(inputLabel)) continue;
      const outputLabel = outputLabels[i] ?? "";
      if (!hasNonAscii(outputLabel)) {
        return { error: `Malformed punycode label "${inputLabel}" — it does not decode to an internationalized label` };
      }
      if (punyToASCII(outputLabel).toLowerCase() !== inputLabel.toLowerCase()) {
        return { error: `Malformed punycode label "${inputLabel}" — it does not round-trip` };
      }
    }

    return { output, labels: labelBreakdown(trimmed, output) };
  } catch (e) {
    return { error: `Cannot convert: ${(e as Error).message}` };
  }
}
