import { describe, it, expect } from 'vitest';
import { parseTable, formatTable, formatMarkdownTable, splitRow } from '../markdownTableCore';

const SIMPLE = `| name | age |
| --- | --- |
| ada | 36 |
| alan | 41 |`;

describe('parseTable', () => {
  it('parses a simple table', () => {
    const t = parseTable(SIMPLE);
    if ('error' in t) throw new Error(t.error);
    expect(t.header).toEqual(['name', 'age']);
    expect(t.rows).toEqual([['ada', '36'], ['alan', '41']]);
    expect(t.alignments).toEqual(['none', 'none']);
  });

  it('parses alignment markers', () => {
    const t = parseTable('| a | b | c |\n| :--- | :---: | ---: |\n| 1 | 2 | 3 |');
    if ('error' in t) throw new Error(t.error);
    expect(t.alignments).toEqual(['left', 'center', 'right']);
  });

  it('honors escaped pipes in cells', () => {
    expect(splitRow('| a \\| b | c |')).toEqual(['a | b', 'c']);
  });

  it('rejects missing delimiter honestly', () => {
    expect('error' in parseTable('| a |\n| 1 |')).toBe(true);
  });

  it('rejects ragged rows with the offending row number', () => {
    const r = parseTable('| a | b |\n| --- | --- |\n| 1 | 2 | 3 |');
    expect('error' in r).toBe(true);
    if ('error' in r) expect(r.error).toContain('Row 3');
  });

  it('rejects empty input honestly', () => {
    expect('error' in parseTable('')).toBe(true);
  });
});

describe('formatTable', () => {
  it('aligns columns to equal width', () => {
    const t = parseTable(SIMPLE);
    if ('error' in t) throw new Error(t.error);
    const out = formatTable(t);
    const lines = out.split('\n');
    // all rows same visual width (+-delimiter variance none: uniform)
    expect(lines[0]).toBe('| name | age |');
    expect(lines[2]).toBe('| ada  | 36  |');
    expect(lines[3]).toBe('| alan | 41  |');
  });

  it('round-trips: formatting a formatted table is a fixed point', () => {
    const first = formatMarkdownTable(SIMPLE);
    if ('error' in first) throw new Error(first.error);
    const second = formatMarkdownTable(first.output);
    if ('error' in second) throw new Error(second.error);
    expect(second.output).toBe(first.output);
  });

  it('preserves alignment semantics in a padded delimiter row', () => {
    const t = parseTable('| a | b | c |\n| :--- | :---: | ---: |\n| 1 | 2 | 3 |');
    if ('error' in t) throw new Error(t.error);
    const lines = formatTable(t).split('\n');
    expect(lines[1]).toBe('| :-- | :-: | --: |');
    expect(lines.every((line) => line.length === lines[0].length)).toBe(true);
  });

  it('counts escaped pipes when computing uniform source widths', () => {
    const out = formatMarkdownTable('| a \\| b | c |\n| --- | --- |\n| x | yy |');
    if ('error' in out) throw new Error(out.error);
    const lines = out.output.split('\n');
    expect(lines).toEqual([
      '| a \\| b | c   |',
      '| ------ | --- |',
      '| x      | yy  |',
    ]);
    expect(lines.every((line) => line.length === 16)).toBe(true);
  });

  it('re-escapes pipes in output', () => {
    const t = parseTable('| a \\| b |\n| --- |\n| x |');
    if ('error' in t) throw new Error(t.error);
    expect(formatTable(t)).toContain('a \\| b');
  });
});
