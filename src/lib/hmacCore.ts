// HMAC computation over WebCrypto (crypto.subtle) — identical primitive in
// browsers and Node 20+. Primary use: verifying and reproducing webhook
// signatures (GitHub `sha256=…`, Stripe, Shopify) during integration
// debugging. No hand-rolled HMAC: the subtle implementation is constant-time
// and audited.

export type HmacAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";
export type HmacEncoding = "hex" | "base64";

export interface HmacResult {
  digest?: string;
  error?: string;
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  // chunked — spread overflows the stack on large inputs
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

export async function computeHmac(
  key: string,
  message: string,
  algorithm: HmacAlgorithm = "SHA-256",
  encoding: HmacEncoding = "hex"
): Promise<HmacResult> {
  if (!key) return { error: "Enter the secret key" };
  if (!message) return { error: "Enter the message payload" };
  try {
    const enc = new TextEncoder();
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      enc.encode(key),
      { name: "HMAC", hash: algorithm },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
    return { digest: encoding === "hex" ? toHex(sig) : toBase64(sig) };
  } catch (e) {
    return { error: `HMAC failed: ${(e as Error).message}` };
  }
}
