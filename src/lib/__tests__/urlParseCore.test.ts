import { describe, it, expect } from 'vitest';
import { parseUrl, buildUrl } from '../urlParseCore';

describe('parseUrl', () => {
  it('decomposes a full URL into all parts', () => {
    const r = parseUrl('https://user:pw@example.com:8443/a/b?x=1&y=2#frag');
    if ('error' in r) throw new Error('unexpected error');
    expect(r.protocol).toBe('https');
    expect(r.username).toBe('user');
    expect(r.password).toBe('pw');
    expect(r.hostname).toBe('example.com');
    expect(r.port).toBe('8443');
    expect(r.pathname).toBe('/a/b');
    expect(r.hash).toBe('frag');
    expect(r.params).toEqual([
      { key: 'x', value: '1' },
      { key: 'y', value: '2' },
    ]);
    expect(r.duplicateKeys).toEqual([]);
  });

  it('surfaces default ports honestly', () => {
    const r = parseUrl('https://example.com/');
    if ('error' in r) throw new Error('unexpected');
    expect(r.port).toBe('443 (default)');
    const h = parseUrl('http://example.com/');
    if ('error' in h) throw new Error('unexpected');
    expect(h.port).toBe('80 (default)');
  });

  it('flags duplicate query keys — a real debugging trap', () => {
    const r = parseUrl('https://x.test/?a=1&a=2&b=3');
    if ('error' in r) throw new Error('unexpected');
    expect(r.duplicateKeys).toEqual(['a']);
    expect(r.params.filter(p => p.key === 'a')).toHaveLength(2);
  });

  it('rejects relative input honestly', () => {
    const r = parseUrl('/just/a/path');
    expect('error' in r && r.error).toMatch(/scheme/);
  });

  it('rejects empty input', () => {
    expect('error' in parseUrl('')).toBe(true);
    expect('error' in parseUrl('   ')).toBe(true);
  });

  it('rejects non-http schemes honestly', () => {
    const r = parseUrl('ftp://files.example.com/x');
    expect('error' in r && r.error).toMatch(/ftp/);
  });

  it('detects punycode IDN hostnames', () => {
    const r = parseUrl('https://xn--nxasmq6b.example/');
    if ('error' in r) throw new Error('unexpected');
    expect(r.isIdn).toBe(true);
  });

  it('decodes percent-encoded hash', () => {
    const r = parseUrl('https://x.test/#hello%20world');
    if ('error' in r) throw new Error('unexpected');
    expect(r.hash).toBe('hello world');
  });

  it('handles empty query values distinctly from missing keys', () => {
    const r = parseUrl('https://x.test/?flag&empty=');
    if ('error' in r) throw new Error('unexpected');
    expect(r.params).toContainEqual({ key: 'flag', value: '' });
    expect(r.params).toContainEqual({ key: 'empty', value: '' });
  });


  it('does not crash on valid URLs with undecodable percent bytes', () => {
    const r = parseUrl('https://%zz@x.test/#%zz');
    if ('error' in r) throw new Error('unexpected');
    expect(r.username).toBe('%zz');
    expect(r.hash).toBe('%zz');
  });
});

describe('buildUrl', () => {
  it('round-trips simple parts', () => {
    const r = buildUrl({ protocol: 'https', hostname: 'example.com', pathname: 'a/b' });
    expect(r).toBe('https://example.com/a/b');
  });

  it('rejects missing hostname honestly', () => {
    const r = buildUrl({ protocol: 'https', hostname: ' ' });
    expect(typeof r === 'object' && 'error' in r).toBe(true);
  });

  it('rejects non-numeric port', () => {
    const r = buildUrl({ protocol: 'https', hostname: 'x.com', port: 'abc' });
    if (typeof r !== 'object' || !('error' in r)) throw new Error('expected rejection');
    expect(r.error).toMatch(/numeric/);
  });

  it('percent-encodes query params correctly', () => {
    const r = buildUrl({
      protocol: 'https',
      hostname: 'x.com',
      params: [{ key: 'q', value: 'a b&c' }],
    });
    if (typeof r !== 'string') throw new Error('expected build success');
    expect(r).toContain('q=a+b%26c');
  });



  it('rejects out-of-range ports instead of silently dropping them', () => {
    const r = buildUrl({ protocol: 'https', hostname: 'x.com', port: '65536' });
    if (typeof r !== 'object' || !('error' in r)) throw new Error('expected rejection');
    expect(r.error).toMatch(/65535/);
  });

  it('parse∘build round trip preserves params', () => {
    const built = buildUrl({
      protocol: 'https',
      hostname: 'x.com',
      pathname: '/p',
      params: [
        { key: 'a', value: '1' },
        { key: 'b', value: '2' },
      ],
    });
    if (typeof built !== 'string') throw new Error('build failed');
    const parsed = parseUrl(built);
    if ('error' in parsed) throw new Error('parse failed');
    expect(parsed.params).toEqual([
      { key: 'a', value: '1' },
      { key: 'b', value: '2' },
    ]);
  });
});
