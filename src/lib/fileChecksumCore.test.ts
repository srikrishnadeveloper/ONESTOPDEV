import { describe, it, expect } from "vitest";
import { hashBuffer, verifyChecksum, normalizeChecksum, ALGORITHM_INFO } from "./fileChecksumCore";

// cross-verified against independent implementations (sha256sum / openssl):
// sha256("") = e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  (empty input, published constant)
// sha256("abc") = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  (FIPS 180-4 example)

describe("hashBuffer — FIPS-published vectors", () => {
  it("sha256 empty", async () => {
    expect(await hashBuffer(new ArrayBuffer(0), "SHA-256")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
  });
  it("sha256 'abc' — FIPS 180-4 reference", async () => {
    expect(await hashBuffer(new TextEncoder().encode("abc").buffer as ArrayBuffer, "SHA-256")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });
  it("sha1 'abc' — FIPS reference", async () => {
    expect(await hashBuffer(new TextEncoder().encode("abc").buffer as ArrayBuffer, "SHA-1")).toBe(
      "a9993e364706816aba3e25717850c26c9cd0d89d"
    );
  });
  it("sha512 'abc' — FIPS reference", async () => {
    expect(await hashBuffer(new TextEncoder().encode("abc").buffer as ArrayBuffer, "SHA-512")).toBe(
      "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a" +
      "2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f"
    );
  });
});

describe("verifyChecksum", () => {
  const sha = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
  it("matches exact and case/whitespace-insensitive", () => {
    expect(verifyChecksum(sha, sha, "SHA-256").matches).toBe(true);
    expect(verifyChecksum(sha.toUpperCase(), sha, "SHA-256").matches).toBe(true);
    expect(verifyChecksum("  " + sha + "\n", sha, "SHA-256").matches).toBe(true);
  });
  it("mismatch detected", () => {
    expect(verifyChecksum(sha, sha.replace("b", "a"), "SHA-256").matches).toBe(false);
  });
  it("wrong-length expected input flagged honestly", () => {
    const r = verifyChecksum("abcd", sha, "SHA-256");
    expect(r.expectedLengthOk).toBe(false);
  });
  it("non-hex expected input flagged", () => {
    expect(verifyChecksum("z".repeat(64), sha, "SHA-256").expectedLengthOk).toBe(false);
  });
});

describe("normalizeChecksum", () => {
  it("strips whitespace and lowercases", () => {
    expect(normalizeChecksum("  AB CD\n")).toBe("abcd");
  });
});

describe("ALGORITHM_INFO honesty", () => {
  it("sha1 is labeled broken for security", () => {
    expect(ALGORITHM_INFO["SHA-1"].note).toMatch(/[Bb]roken/);
  });
});
