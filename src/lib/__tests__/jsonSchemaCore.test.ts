import { describe, it, expect } from 'vitest';
import { inferSchema, mergeSchema } from '../jsonSchemaCore';

describe('inferSchema', () => {
  it('infers scalar types correctly', () => {
    const r = inferSchema('{"a": 1, "b": 1.5, "c": "x", "d": true, "e": null}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.properties!.a.type).toBe('integer');
    expect(r.properties!.b.type).toBe('number');
    expect(r.properties!.c.type).toBe('string');
    expect(r.properties!.d.type).toBe('boolean');
    expect(r.properties!.e.type).toBe('null');
  });

  it('marks all single-sample object keys required', () => {
    const r = inferSchema('{"x": 1, "y": 2}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.required).toEqual(['x', 'y']);
  });

  it('detects optional keys when array items disagree', () => {
    const r = inferSchema('[{"a": 1, "b": 2}, {"a": 3}]');
    if ('error' in r) throw new Error('unexpected');
    const itemSchema = r.items!;
    // 'b' missing from second sample → not required; 'a' in both → required
    expect(itemSchema.required).toEqual(['a']);
    expect(itemSchema.properties!.b.type).toBe('integer');
  });

  it('merges integer and number into number — the honest widening', () => {
    const r = inferSchema('[1, 1.5]');
    if ('error' in r) throw new Error('unexpected');
    expect(r.items!.type).toBe('number');
  });

  it('produces a type array for genuinely mixed arrays', () => {
    const r = inferSchema('[1, "x"]');
    if ('error' in r) throw new Error('unexpected');
    expect(r.items!.type).toEqual(['integer', 'string']);
  });

  it('detects common string formats', () => {
    const r = inferSchema('{"email": "a@b.com", "when": "2026-01-15T10:00:00Z", "url": "https://x.co"}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.properties!.email.format).toBe('email');
    expect(r.properties!.when.format).toBe('date-time');
    expect(r.properties!.url.format).toBe('uri');
  });

  it('does not overclaim formats on plain strings', () => {
    const r = inferSchema('{"name": "just a name"}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.properties!.name.format).toBeUndefined();
  });

  it('rejects invalid JSON honestly with parse error', () => {
    const r = inferSchema('{not json');
    expect('error' in r && r.error).toMatch(/Invalid JSON/);
  });

  it('rejects empty input', () => {
    expect('error' in inferSchema('')).toBe(true);
    expect('error' in inferSchema('   ')).toBe(true);
  });

  it('handles nested objects recursively', () => {
    const r = inferSchema('{"outer": {"inner": {"deep": 1}}}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.properties!.outer.properties!.inner.properties!.deep.type).toBe('integer');
  });

  it('empty arrays yield bare array type without items claim', () => {
    const r = inferSchema('{"list": []}');
    if ('error' in r) throw new Error('unexpected');
    expect(r.properties!.list.type).toBe('array');
    expect(r.properties!.list.items).toBeUndefined();
  });
});

describe('mergeSchema', () => {
  it('format survives only when both samples agree', () => {
    const a = { type: 'string' as const, format: 'email' };
    const b = { type: 'string' as const, format: 'email' };
    const c = { type: 'string' as const };
    expect(mergeSchema(a, b).format).toBe('email');
    expect(mergeSchema(a, c).format).toBeUndefined();
  });
});
