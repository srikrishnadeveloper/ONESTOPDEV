// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { analyzeXml, formatXml, escapeXmlText } from '../xmlFormatCore';

describe('analyzeXml', () => {
  it('accepts well-formed xml with stats', () => {
    const r = analyzeXml('<root><a><b>text</b></a><c/></root>');
    expect(r.valid).toBe(true);
    expect(r.rootTag).toBe('root');
    expect(r.elementCount).toBe(4);
    expect(r.depth).toBe(3);
  });

  it('rejects malformed xml honestly', () => {
    const r = analyzeXml('<root><unclosed></root>');
    expect(r.valid).toBe(false);
    expect(r.error).toBeTruthy();
  });

  it('rejects empty input', () => {
    expect(analyzeXml('').valid).toBe(false);
  });

  it('rejects mismatched tags', () => {
    expect(analyzeXml('<a></b>').valid).toBe(false);
  });
});

describe('formatXml', () => {
  it('indents nested elements', () => {
    const r = formatXml('<root><a><b>x</b></a></root>', 2);
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toBe('<root>\n  <a>\n    <b>x</b>\n  </a>\n</root>');
  });

  it('self-closes empty elements', () => {
    const r = formatXml('<root><empty></empty></root>');
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toContain('<empty/>');
  });

  it('preserves attributes with escaped values', () => {
    const r = formatXml('<root><a href="x&amp;y">t</a></root>');
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toContain('href="x&amp;y"');
  });

  it('keeps mixed content inline to preserve semantics', () => {
    const r = formatXml('<p>Hello <b>world</b> again</p>');
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toContain('Hello');
    expect(r.formatted).toContain('<b>world</b>');
    // must NOT split mixed content across indented lines
    expect(r.formatted.split('\n')).toHaveLength(1);
  });

  it('preserves the xml declaration', () => {
    const r = formatXml('<?xml version="1.0"?><root/>');
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted.startsWith('<?xml version="1.0"?>')).toBe(true);
  });

  it('refuses to format invalid xml honestly', () => {
    const r = formatXml('<broken');
    expect('error' in r).toBe(true);
  });


  it('preserves comments, CDATA, processing instructions, and doctype instead of dropping them', () => {
    const input = '<?xml version="1.0"?><!DOCTYPE root [<!ELEMENT root ANY>]><?pi go?><root><!--keep--><a><![CDATA[x<y]]></a></root><!--tail-->';
    const r = formatXml(input);
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toContain('<!DOCTYPE root [<!ELEMENT root ANY>]>');
    expect(r.formatted).toContain('<?pi go?>');
    expect(r.formatted).toContain('<!--keep-->');
    expect(r.formatted).toContain('<![CDATA[x<y]]>');
    expect(r.formatted).toContain('<!--tail-->');
  });

  it('preserves whitespace inside text-only elements because XML whitespace can be significant', () => {
    const r = formatXml('<root><b> spaced  text </b></root>');
    if ('error' in r) throw new Error(r.error);
    expect(r.formatted).toContain('<b> spaced  text </b>');
  });
});

describe('escapeXmlText', () => {
  it('escapes all five xml entities', () => {
    expect(escapeXmlText(`<a & "b" 'c'>`)).toBe('&lt;a &amp; &quot;b&quot; &apos;c&apos;&gt;');
  });
});
