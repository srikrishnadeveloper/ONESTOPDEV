// IDN/punycode conversion over the punycode library — RFC 3492 reference
// implementation. toASCII/toUnicode handle full domain labels (xn-- prefix
// management); encode/decode are the raw RFC primitives.

import * as punycode from "punycode";

export interface ConversionResult {
  output?: string;
  error?: string;
  labels?: { input: string; output: string }[];
}

export function toAscii(domain: string): ConversionResult {
  const trimmed = domain.trim().replace(/^https?:\/\//, "").split("/")[0];
  if (!trimmed) return { error: "Enter a domain name (e.g. münchen.de)" };
  try {
    const output = punycode.toASCII(trimmed);
    const labels = trimmed.split(".").map((label, i) => ({
      input: label,
      output: output.split(".")[i] ?? "",
    }));
    return { output, labels };
  } catch (e) {
    return { error: `Cannot convert: ${(e as Error).message}` };
  }
}

export function toUnicode(ascii: string): ConversionResult {
  const trimmed = ascii.trim();
  if (!trimmed) return { error: "Enter a punycode domain (e.g. xn--mnchen-3ya.de)" };
  try {
    const output = punycode.toUnicode(trimmed);
    const labels = trimmed.split(".").map((label, i) => ({
      input: label,
      output: output.split(".")[i] ?? "",
    }));
    return { output, labels };
  } catch (e) {
    return { error: `Cannot convert: ${(e as Error).message}` };
  }
}
