import { describe, it, expect } from 'vitest';
import { encryptVaultSecret, decryptVaultSecret, isVaultEncrypted } from '../vaultCrypto';

// The API vault's encryption core: a broken round-trip silently destroys
// stored credentials, and a missing authentication check would let tampered
// ciphertext decrypt into garbage the app trusts.

describe('vaultCrypto', () => {
  it('round-trips a secret through encrypt/decrypt', async () => {
    const secret = 'sk-test-entropy-1234567890!@#$%^&*()';
    const encrypted = await encryptVaultSecret(secret, 'correct horse battery staple');
    expect(encrypted).not.toContain(secret);
    const decrypted = await decryptVaultSecret(encrypted, 'correct horse battery staple');
    expect(decrypted).toBe(secret);
  }, 20000);

  it('produces unique ciphertexts for identical inputs — random salt and iv', async () => {
    const a = await encryptVaultSecret('same-secret', 'same-pass');
    const b = await encryptVaultSecret('same-secret', 'same-pass');
    expect(a).not.toBe(b);
  }, 20000);

  it('rejects the wrong passphrase — AES-GCM authentication must fail, not garbage-decrypt', async () => {
    const encrypted = await encryptVaultSecret('top secret', 'right-pass');
    await expect(decryptVaultSecret(encrypted, 'wrong-pass')).rejects.toThrow();
  }, 20000);

  it('rejects tampered ciphertext — flipping a character must fail authentication', async () => {
    const encrypted = await encryptVaultSecret('integrity matters', 'pass');
    const parts = encrypted.split(':');
    const ct = parts[3];
    const flip = ct[10] === 'A' ? 'B' : 'A';
    parts[3] = ct.slice(0, 10) + flip + ct.slice(11);
    await expect(decryptVaultSecret(parts.join(':'), 'pass')).rejects.toThrow();
  }, 20000);

  it('rejects malformed payloads honestly', async () => {
    await expect(decryptVaultSecret('garbage', 'pass')).rejects.toThrow('Unsupported');
    await expect(decryptVaultSecret('unknown-v9:aa:bb:cc', 'pass')).rejects.toThrow('Unsupported');
  });

  it('detects encrypted vs plaintext vault values', () => {
    expect(isVaultEncrypted('osd-v1:abc:def:ghi')).toBe(true);
    expect(isVaultEncrypted('v1:abc:def:ghi')).toBe(true);
    expect(isVaultEncrypted('plaintext-api-key')).toBe(false);
  });

  it('handles unicode secrets — encoding must survive the round-trip', async () => {
    const secret = ' — ünïcödé 🔐';
    const encrypted = await encryptVaultSecret(secret, 'pass');
    expect(await decryptVaultSecret(encrypted, 'pass')).toBe(secret);
  }, 20000);
});
