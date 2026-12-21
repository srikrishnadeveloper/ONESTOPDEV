import { describe, it, expect } from "vitest";
import { computeHmac } from "./hmacCore";
import { createHmac } from "node:crypto";

// Oracle: node:crypto is the independent reference implementation of the
// same primitive — agreement proves correct WebCrypto wiring.
function nodeHmac(key: string, msg: string, algo: string): string {
  return createHmac(algo.replace("-", "").toLowerCase(), key).update(msg, "utf8").digest("hex");
}

describe("computeHmac — cross-verified against node:crypto", () => {
  it("SHA-256 matches node reference", async () => {
    const r = await computeHmac("secret", "payload body", "SHA-256", "hex");
    expect(r.digest).toBe(nodeHmac("secret", "payload body", "SHA-256"));
  });

  it("SHA-1 and SHA-512 match node reference", async () => {
    expect((await computeHmac("k", "m", "SHA-1", "hex")).digest).toBe(nodeHmac("k", "m", "SHA-1"));
    expect((await computeHmac("k", "m", "SHA-512", "hex")).digest).toBe(nodeHmac("k", "m", "SHA-512"));
  });

  it("unicode keys/messages hash as UTF-8 exactly like node", async () => {
    const r = await computeHmac("कunci", "मैसेज é", "SHA-256", "hex");
    expect(r.digest).toBe(nodeHmac("कunci", "मैसेज é", "SHA-256"));
  });

  it("base64 output is the hex digest re-encoded", async () => {
    const hex = (await computeHmac("key", "msg", "SHA-256", "hex")).digest!;
    const b64 = (await computeHmac("key", "msg", "SHA-256", "base64")).digest!;
    expect(Buffer.from(hex, "hex").toString("base64")).toBe(b64);
  });

  it("known GitHub webhook test vector shape (sha256= prefix usage)", async () => {
    // GitHub docs example pattern: HMAC-SHA256 of the raw body with the secret
    const r = await computeHmac("It's a Secret to Everybody", "Hello, World!", "SHA-256", "hex");
    expect(r.digest).toBe("757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17");
  });

  it("missing inputs reported, never empty-signed", async () => {
    expect((await computeHmac("", "m")).error).toBeTruthy();
    expect((await computeHmac("k", "")).error).toBeTruthy();
  });
});
