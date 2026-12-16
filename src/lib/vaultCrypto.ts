const encoder = new TextEncoder();
const decoder = new TextDecoder();
const FORMAT_VERSION = 'osd-v1';
const LEGACY_FORMAT_VERSION = 'v1';
const PBKDF2_ITERATIONS = 310000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export function isVaultEncrypted(value: string): boolean {
  return value.startsWith(`${FORMAT_VERSION}:`) || value.startsWith(`${LEGACY_FORMAT_VERSION}:`);
}

export async function encryptVaultSecret(secret: string, passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(secret)
  ));

  return [
    FORMAT_VERSION,
    bytesToBase64(salt),
    bytesToBase64(iv),
    bytesToBase64(ciphertext),
  ].join(':');
}

export async function decryptVaultSecret(payload: string, passphrase: string): Promise<string> {
  const [version, saltBase64, ivBase64, ciphertextBase64] = payload.split(':');
  if ((version !== FORMAT_VERSION && version !== LEGACY_FORMAT_VERSION) || !saltBase64 || !ivBase64 || !ciphertextBase64) {
    throw new Error('Unsupported encrypted vault format');
  }

  try {
    const salt = base64ToBytes(saltBase64);
    const iv = base64ToBytes(ivBase64);
    const ciphertext = base64ToBytes(ciphertextBase64);
    const key = await deriveKey(passphrase, salt);
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
    return decoder.decode(plaintext);
  } catch {
    throw new Error('Incorrect vault passphrase or corrupted key');
  }
}
