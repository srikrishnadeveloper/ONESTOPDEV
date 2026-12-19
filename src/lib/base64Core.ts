// Pure base64 codec cores extracted from Base64EncoderDecoder so the exact
// byte behavior is unit-testable. The browser btoa/atob pair is latin1-only,
// so Unicode safety comes from UTF-8 encoding the text first — these wrappers
// encode that contract in one place.

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeTextToBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

export function decodeBase64ToText(base64: string): string {
  return new TextDecoder().decode(base64ToBytes(base64));
}

export function isValidBase64(text: string): boolean {
  // The charset test alone lies: misplaced padding ("ab==cd") and lengths
  // that are not a multiple of 4 pass it while atob throws. Padding may only
  // appear at the very end, at most two characters.
  if (text.length % 4 !== 0) return false;
  return /^[A-Za-z0-9+/]*={0,2}$/.test(text);
}
