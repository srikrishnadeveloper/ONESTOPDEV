// URL percent-encoding logic. The two operations are NOT symmetric in what
// they should encode: full-URL encoding must preserve the URL's structural
// characters (: / ? # & =) while component encoding escapes everything
// reserved — that distinction is the most common real-world misuse of
// encodeURIComponent vs encodeURI, so the tool exposes both modes honestly.

export type EncodeMode = "component" | "full-url";

export interface CodecResult {
  output: string;
  error: string | null;
}

export function encodeUrl(input: string, mode: EncodeMode): string {
  if (mode === "component") return encodeURIComponent(input);
  return encodeURI(input);
}

// Decoding validates input: a lone '%' or truncated '%4' sequence is malformed
// percent-encoding, and the honest answer is an error — not a silent pass-
// through that pretends the input was valid.
export function decodeUrl(input: string): CodecResult {
  if (input.length === 0) return { output: "", error: null };
  const malformed = /%(?![0-9A-Fa-f]{2})/.test(input);
  if (malformed) {
    return {
      output: "",
      error: "Malformed percent-encoding: every '%' must be followed by exactly two hex digits.",
    };
  }
  try {
    return { output: decodeURIComponent(input), error: null };
  } catch {
    return {
      output: "",
      error: "Input is not valid percent-encoded UTF-8 — it may have been encoded by a non-standard tool.",
    };
  }
}

export function usesComponentEncoding(mode: EncodeMode): string {
  return mode === "component"
    ? "Component mode escapes every reserved character — correct for query values, path segments, and form data."
    : "Full-URL mode preserves structural characters (: / ? # & =) — correct for whole URLs you still want readable.";
}

// Round-trip proof helper used by tests: what a mode encodes, decoding must
// restore byte-identically for arbitrary unicode input.
export function roundTrip(input: string, mode: EncodeMode): boolean {
  const encoded = encodeUrl(input, mode);
  const decoded = decodeUrl(encoded);
  return decoded.error === null && decoded.output === input;
}
