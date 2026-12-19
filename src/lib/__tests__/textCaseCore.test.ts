import { describe, it, expect } from 'vitest';
import {
  toTitleCase, toSentenceCase, toAlternatingCase, toCamelCase,
  toPascalCase, toSnakeCase, toKebabCase, toReverseText,
} from '../textCaseCore';

describe('textCaseCore exactness', () => {
  it('title case capitalizes each space-separated word', () => {
    expect(toTitleCase('hello world')).toBe('Hello World');
    expect(toTitleCase('HELLO')).toBe('Hello');
  });

  it('sentence case capitalizes after terminal punctuation only', () => {
    expect(toSentenceCase('hello. world! yes? no')).toBe('Hello. World! Yes? No');
    expect(toSentenceCase('example.com is here')).toBe('Example.com is here');
  });

  it('alternating case starts lowercase at even indices', () => {
    expect(toAlternatingCase('hello')).toBe('hElLo');
  });

  it('camelCase strips separators and lowercases the first letter', () => {
    expect(toCamelCase('hello world')).toBe('helloWorld');
    expect(toCamelCase('Hello-World_test')).toBe('helloWorldTest');
  });

  it('PascalCase uppercases the first letter', () => {
    expect(toPascalCase('hello world')).toBe('HelloWorld');
  });

  it('snake and kebab collapse whitespace runs into single separators', () => {
    expect(toSnakeCase('hello   world')).toBe('hello_world');
    expect(toKebabCase('hello   world')).toBe('hello-world');
  });

  it('reverse handles ASCII exactly', () => {
    expect(toReverseText('abc')).toBe('cba');
    expect(toReverseText('')).toBe('');
  });

  it('reverse preserves astral characters — regression pin for surrogate corruption', () => {
    // split('') reverses UTF-16 units and produces lone surrogates; Array.from
    // iterates codepoints. 'a🚀b' must reverse to 'b🚀a', not mojibake.
    expect(toReverseText('a🚀b')).toBe('b🚀a');
    expect(toReverseText('🚀🎉')).toBe('🎉🚀');
    // every output must be well-formed Unicode: no lone surrogates
    const out = toReverseText('x🚀y🎉z');
    expect(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/.test(out)).toBe(false);
  });

  it('reverse round-trips twice to the identity', () => {
    for (const s of ['hello', 'a🚀b🎉c', 'இந்தியா']) {
      expect(toReverseText(toReverseText(s))).toBe(s);
    }
  });
});

describe('toAlternatingCase astral exactness', () => {
  it('alternates by visible character, not UTF-16 code unit', () => {
    // split('') counts the emoji as two units, flipping the phase for the
    // rest of the string — 'b' must stay lowercase at visible index 2.
    expect(toAlternatingCase('a😀b')).toBe('a😀b');
    expect(toAlternatingCase('ab')).toBe('aB');
    expect(toAlternatingCase('😀ab')).toBe('😀Ab');
  });
});
