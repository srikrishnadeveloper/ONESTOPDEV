import { describe, it, expect } from 'vitest';
import { decodeJwt } from '../jwtCore';

function b64url(obj: unknown): string {
  // UTF-8-safe base64url — btoa alone throws on non-Latin1 input, which is
  // exactly what real JWTs with unicode claims contain.
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function makeJwt(header: unknown, payload: unknown, sig = 'sig'): string {
  return `${b64url(header)}.${b64url(payload)}.${sig}`;
}

describe('decodeJwt', () => {
  it('decodes a well-formed token into header, payload and signature', () => {
    const jwt = makeJwt({ alg: 'HS256', typ: 'JWT' }, { sub: 'user-1', role: 'admin' });
    const result = decodeJwt(jwt);
    expect(result.header.alg).toBe('HS256');
    expect(result.payload.sub).toBe('user-1');
    expect(result.signature).toBe('sig');
  });

  it('rejects tokens without exactly three segments', () => {
    expect(() => decodeJwt('only.two')).toThrow('three');
    expect(() => decodeJwt('a.b.c.d')).toThrow('three');
    expect(() => decodeJwt('not-a-jwt')).toThrow('three');
    expect(() => decodeJwt('a..c')).toThrow('three');
  });

  it('rejects non-JSON segments honestly', () => {
    expect(() => decodeJwt('aaa.bbb.ccc')).toThrow('header');
    const goodHeader = b64url({ alg: 'HS256' });
    expect(() => decodeJwt(`${goodHeader}.zzz.sig`)).toThrow('payload');
  });

  it('rejects non-object payloads — arrays and scalars are not claims sets', () => {
    expect(() => decodeJwt(makeJwt({ alg: 'HS256' }, [1, 2]))).toThrow('object');
    expect(() => decodeJwt(makeJwt({ alg: 'HS256' }, 'string'))).toThrow('object');
  });

  it('marks an expired exp claim expired and a future one valid', () => {
    const now = 1700000000000;
    const expired = decodeJwt(makeJwt({ alg: 'x' }, { exp: 1600000000 }), now);
    expect(expired.claims.find((c) => c.key === 'exp')?.temporalState).toBe('expired');
    const valid = decodeJwt(makeJwt({ alg: 'x' }, { exp: 1800000000 }), now);
    expect(valid.claims.find((c) => c.key === 'exp')?.temporalState).toBe('valid');
  });

  it('marks a future nbf as not-yet-valid', () => {
    const now = 1700000000000;
    const result = decodeJwt(makeJwt({ alg: 'x' }, { nbf: 1800000000 }), now);
    expect(result.claims.find((c) => c.key === 'nbf')?.temporalState).toBe('future');
  });

  it('humanizes time claims with ISO dates while keeping raw seconds', () => {
    const result = decodeJwt(makeJwt({ alg: 'x' }, { iat: 1700000000 }));
    const iat = result.claims.find((c) => c.key === 'iat');
    expect(iat?.value).toContain('2023-11-14');
    expect(iat?.value).toContain('1700000000');
  });

  it('handles unicode payloads — base64url decoding must be UTF-8 aware', () => {
    const jwt = makeJwt({ alg: 'HS256' }, { name: 'ünïcödé 🔐' });
    expect(decodeJwt(jwt).payload.name).toBe('ünïcödé 🔐');
  });

  it('serializes nested objects in claim values instead of printing [object Object]', () => {
    const jwt = makeJwt({ alg: 'x' }, { nested: { a: 1 } });
    const claim = decodeJwt(jwt).claims.find((c) => c.key === 'nested');
    expect(claim?.value).toBe('{"a":1}');
  });

  it('tolerates surrounding whitespace in pasted tokens', () => {
    const jwt = makeJwt({ alg: 'HS256' }, { sub: 'x' });
    expect(decodeJwt(`  ${jwt}\n`).payload.sub).toBe('x');
  });
});
