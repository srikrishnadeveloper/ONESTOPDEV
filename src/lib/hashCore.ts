// Pure hashing-core logic. The digest itself uses WebCrypto (async, secure-
// context only); this module owns input normalization, encoding honesty, and
// output formatting so the component stays thin.

export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export const HASH_ALGORITHMS: HashAlgorithm[] = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"];

export interface HashResult {
  algorithm: HashAlgorithm;
  hex: string;
  inputBytes: number;
}

// Text is UTF-8 encoded before hashing — the same rule every standard tool
// applies, but disclosed because multibyte input changes the digest versus
// naive byte interpretations.
export function encodeInput(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

export function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function digest(text: string, algorithm: HashAlgorithm): Promise<HashResult> {
  const data = encodeInput(text);
  const buf = await crypto.subtle.digest(algorithm, data as BufferSource);
  return {
    algorithm,
    hex: bytesToHex(buf),
    inputBytes: data.byteLength,
  };
}

export async function digestAll(text: string): Promise<HashResult[]> {
  return Promise.all(HASH_ALGORITHMS.map((a) => digest(text, a)));
}

// WebCrypto subtle is only exposed in secure contexts (https/localhost).
// Honest detection beats a confusing runtime TypeError.
export function hashingAvailable(): boolean {
  return typeof crypto !== "undefined" && typeof crypto.subtle?.digest === "function";
}

// Known-answer fixtures (FIPS / RFC vectors) used by tests and the UI's
// self-check. "abc" vectors are the canonical published ones.
export const KNOWN_ANSWERS: Record<HashAlgorithm, { input: string; hex: string }> = {
  "SHA-1": { input: "abc", hex: "a9993e364706816aba3e25717850c26c9cd0d89d" },
  "SHA-256": { input: "abc", hex: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad" },
  "SHA-384": {
    input: "abc",
    hex: "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7",
  },
  "SHA-512": {
    input: "abc",
    hex: "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
  },
};
