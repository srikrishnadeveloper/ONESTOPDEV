import { describe, it, expect } from "vitest";
import { digest, digestAll, encodeInput, bytesToHex, hashingAvailable, KNOWN_ANSWERS, HASH_ALGORITHMS } from "../hashCore";

describe("hash digests match published known-answer vectors", () => {
  for (const algo of HASH_ALGORITHMS) {
    it(`${algo} of "abc" matches the FIPS/RFC vector`, async () => {
      const r = await digest(KNOWN_ANSWERS[algo].input, algo);
      expect(r.hex).toBe(KNOWN_ANSWERS[algo].hex);
    });
  }

  it("digestAll returns every algorithm", async () => {
    const rs = await digestAll("abc");
    expect(rs).toHaveLength(4);
    for (const r of rs) expect(r.hex).toBe(KNOWN_ANSWERS[r.algorithm].hex);
  });
});

describe("encoding honesty", () => {
  it("empty input hashes correctly — never treated as missing", async () => {
    const r = await digest("", "SHA-256");
    expect(r.hex).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(r.inputBytes).toBe(0);
  });

  it("multibyte input is UTF-8 encoded — byte count disclosed honestly", async () => {
    const r = await digest("héllo", "SHA-256");
    expect(r.inputBytes).toBe(6); // é is two bytes in UTF-8
    // cross-checked against sha256sum of the UTF-8 bytes
    expect(r.hex).toBe("3c48591d8d098a4538f5e013dfcf406e948eac4d3277b10bf614e295d6068179");
  });

  it("bytesToHex round-trips lowercase padded hex", () => {
    expect(bytesToHex(new Uint8Array([0, 15, 255, 16]).buffer)).toBe("000fff10");
  });

  it("encodeInput produces UTF-8 multibyte sequences", () => {
    expect(Array.from(encodeInput("é"))).toEqual([0xc3, 0xa9]);
  });
});

describe("environment honesty", () => {
  it("hashingAvailable reflects the real crypto surface", () => {
    expect(hashingAvailable()).toBe(true); // node test env exposes webcrypto
  });
});
