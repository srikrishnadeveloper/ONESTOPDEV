import { describe, it, expect } from 'vitest';
import { encryptVaultSecret, decryptVaultSecret, isVaultEncrypted } from '../vaultCrypto';

describe('vaultCrypto', () => {
  it('round-trips a secret with the correct passphrase', async () => {
    const encrypted = await encryptVaultSecret('my-api-key-12345', 'correct horse battery staple');
    expect(encrypted).not.toContain('my-api-key-12345');
    const decrypted = await decryptVaultSecret(encrypted, 'correct horse battery staple');
    expect(decrypted).toBe('my-api-key-12345');
  });

  it('produces different ciphertexts for the same secret (random salt+iv)', async () => {
    const a = await encryptVaultSecret('same-secret', 'pw');
    const b = await encryptVaultSecret('same-secret', 'pw');
    expect(a).not.toBe(b);
  });

  it('rejects the wrong passphrase', async () => {
    const encrypted = await encryptVaultSecret('secret', 'right-pw');
    await expect(decryptVaultSecret(encrypted, 'wrong-pw')).rejects.toThrow();
  });

  it('handles unicode secrets', async () => {
    const secret = '🔐 key with ünïcode and ';
    const encrypted = await encryptVaultSecret(secret, 'pw');
    expect(await decryptVaultSecret(encrypted, 'pw')).toBe(secret);
  });

  it('handles empty secrets', async () => {
    const encrypted = await encryptVaultSecret('', 'pw');
    expect(await decryptVaultSecret(encrypted, 'pw')).toBe('');
  });

  it('isVaultEncrypted detects the current format', async () => {
    const encrypted = await encryptVaultSecret('x', 'pw');
    expect(isVaultEncrypted(encrypted)).toBe(true);
    expect(isVaultEncrypted('plaintext-api-key')).toBe(false);
    expect(isVaultEncrypted('v1:abc:def:ghi')).toBe(true);
  });

  it('rejects malformed payloads', async () => {
    await expect(decryptVaultSecret('osd-v1:only-three:parts', 'pw')).rejects.toThrow('Unsupported encrypted vault format');
    await expect(decryptVaultSecret('bogus:aa:bb:cc', 'pw')).rejects.toThrow('Unsupported encrypted vault format');
    await expect(decryptVaultSecret('', 'pw')).rejects.toThrow();
  });

  it('rejects corrupted ciphertext (integrity check)', async () => {
    const encrypted = await encryptVaultSecret('secret', 'pw');
    const parts = encrypted.split(':');
    // flip a character in the ciphertext segment
    const ct = parts[3];
    parts[3] = (ct[0] === 'A' ? 'B' : 'A') + ct.slice(1);
    await expect(decryptVaultSecret(parts.join(':'), 'pw')).rejects.toThrow();
  });
});
