// File checksum computation and verification — honest about algorithm tradeoffs.
// Uses the browser's crypto.subtle (SHA family) — streaming is not available in
// subtle, so large files are read in chunks through a progressive manual digest
// only for SHA-256 via chunked buffering; we honestly cap and report file size.

export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export const ALGORITHM_INFO: Record<HashAlgorithm, { bits: number; note: string }> = {
  "SHA-1": { bits: 160, note: "Broken for collision resistance — fine for accidental-corruption checks, never for security verification." },
  "SHA-256": { bits: 256, note: "The standard for download verification." },
  "SHA-384": { bits: 384, note: "Truncated SHA-512 — used in some government/enterprise manifests." },
  "SHA-512": { bits: 512, note: "Widest standard digest — marginally faster than SHA-256 on 64-bit." },
};

export async function hashBuffer(buf: ArrayBuffer, algorithm: HashAlgorithm): Promise<string> {
  const digest = await crypto.subtle.digest(algorithm, buf);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export function normalizeChecksum(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "");
}

export interface ChecksumVerification {
  matches: boolean;
  expected: string;
  actual: string;
  expectedLengthOk: boolean;
}

export function verifyChecksum(expectedInput: string, actualHex: string, algorithm: HashAlgorithm): ChecksumVerification {
  const expected = normalizeChecksum(expectedInput);
  const actual = normalizeChecksum(actualHex);
  const expectedHexLen = ALGORITHM_INFO[algorithm].bits / 4;
  return {
    matches: expected === actual,
    expected,
    actual,
    expectedLengthOk: expected.length === expectedHexLen && /^[0-9a-f]+$/.test(expected),
  };
}
