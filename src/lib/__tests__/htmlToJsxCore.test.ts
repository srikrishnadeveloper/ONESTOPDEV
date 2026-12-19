// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { convertHtmlFragmentToJsx } from '../htmlToJsxCore';

describe('htmlToJsxCore exactness', () => {
  it('converts a simple element with class → className', () => {
    const out = convertHtmlFragmentToJsx('<div class="box">Hi</div>');
    expect(out).toContain('className="box"');
    expect(out).toContain('<div');
    expect(out).toContain('</div>');
  });

  it('void elements self-close without children', () => {
    const out = convertHtmlFragmentToJsx('<img src="a.png" alt="x">');
    expect(out).toContain('<img src="a.png" alt="x" />');
    expect(out).not.toContain('</img>');
  });

  it('boolean attributes become jsx boolean literals', () => {
    const out = convertHtmlFragmentToJsx('<input type="text" disabled required>');
    expect(out).toContain('disabled={true}');
    expect(out).toContain('required={true}');
  });

  it('inline styles become camelCased style objects', () => {
    const out = convertHtmlFragmentToJsx('<div style="background-color: red; margin-top: 4px">x</div>');
    expect(out).toContain('backgroundColor: "red"');
    expect(out).toContain('marginTop: "4px"');
    expect(out).not.toContain('background-color');
  });

  it('for becomes htmlFor and tabindex becomes tabIndex', () => {
    const out = convertHtmlFragmentToJsx('<label for="email" tabindex="0">E</label>');
    expect(out).toContain('htmlFor="email"');
    expect(out).toContain('tabIndex="0"');
  });

  it('html comments become jsx comments', () => {
    const out = convertHtmlFragmentToJsx('<div><!-- note -->x</div>');
    expect(out).toContain('{/* note */}');
  });

  it('text with quotes is safely string-escaped, never broken', () => {
    const out = convertHtmlFragmentToJsx('<p>it\'s "quoted"</p>');
    // the text must appear as a JS string literal — JSON.stringify escaping
    expect(out).toContain('{"it\'s \\"quoted\\""}');
  });

  it('nested structure nests in output order', () => {
    const out = convertHtmlFragmentToJsx('<ul><li>a</li><li>b</li></ul>');
    expect(out.indexOf('<ul>')).toBeLessThan(out.indexOf('<li>'));
    expect(out.indexOf('</ul>')).toBeGreaterThan(out.indexOf('</li>'));
  });

  it('pre content preserves whitespace exactly', () => {
    const out = convertHtmlFragmentToJsx('<pre>  indented\n    lines</pre>');
    expect(out).toContain('  indented\\n    lines');
  });

  it('malformed html does not throw — browser parser recovery semantics', () => {
    expect(() => convertHtmlFragmentToJsx('<div><span>unclosed')).not.toThrow();
    expect(() => convertHtmlFragmentToJsx('')).not.toThrow();
  });
});
