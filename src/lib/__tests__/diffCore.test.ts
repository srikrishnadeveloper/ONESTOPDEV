import { describe, it, expect } from 'vitest';
import { diffLines, collapseUnchanged, MAX_LINES } from '../diffCore';

const ok = (l: string, r: string) => {
  const d = diffLines(l, r);
  if ('error' in d) throw new Error(d.error);
  return d;
};

describe('diffLines', () => {
  it('identical input is all same', () => {
    const d = ok('a\nb\nc', 'a\nb\nc');
    expect(d.lines.every((l) => l.type === 'same')).toBe(true);
    expect(d.addedCount).toBe(0);
    expect(d.removedCount).toBe(0);
  });

  it('empty vs content is all additions', () => {
    const d = ok('', 'x\ny');
    expect(d.addedCount).toBe(2);
    expect(d.removedCount).toBe(0);
  });

  it('content vs empty is all removals', () => {
    const d = ok('x\ny', '');
    expect(d.removedCount).toBe(2);
    expect(d.addedCount).toBe(0);
  });

  it('both empty is an empty diff', () => {
    expect(ok('', '').lines).toHaveLength(0);
  });

  it('single changed line renders as removal + addition, not same', () => {
    const d = ok('a\nb\nc', 'a\nB\nc');
    expect(d.lines.map((l) => l.type)).toEqual(['same', 'removed', 'added', 'same']);
  });

  it('insertion in the middle keeps surrounding context matched', () => {
    const d = ok('a\nc', 'a\nb\nc');
    expect(d.lines.map((l) => l.type)).toEqual(['same', 'added', 'same']);
  });

  it('trailing newline difference is honest — split produces a real extra empty line', () => {
    const d = ok('a', 'a\n');
    expect(d.addedCount).toBe(1);
  });

  it('line numbers are 1-based per side', () => {
    const d = ok('a\nx', 'a\ny\nx');
    const added = d.lines.find((l) => l.type === 'added');
    expect(added?.rightNumber).toBe(2);
    const tail = d.lines[d.lines.length - 1];
    expect(tail.leftNumber).toBe(2);
    expect(tail.rightNumber).toBe(3);
  });

  it('rejects oversize inputs honestly', () => {
    const big = Array(MAX_LINES + 1).fill('x').join('\n');
    const r = diffLines(big, '');
    expect('error' in r).toBe(true);
  });

  it('handles repeated lines correctly (LCS does not misalign)', () => {
    const d = ok('x\na\nx\na', 'x\nx\na\na');
    // must still end with matching 'a's; counts must be consistent
    expect(d.lines.filter((l) => l.type === 'same')).toHaveLength(2 + 1);
    expect(d.addedCount + d.unchangedCount).toBe(4);
    expect(d.removedCount + d.unchangedCount).toBe(4);
  });
});

describe('collapseUnchanged', () => {
  it('collapses long same-runs and keeps context around changes', () => {
    const same = Array(20).fill('s');
    const left = same.concat(['L']).join('\n');
    const right = same.concat(['R']).join('\n');
    const d = ok(left, right);
    const collapsed = collapseUnchanged(d.lines, 3);
    const marker = collapsed.find((l) => l.type === 'collapsed');
    expect(marker).toBeTruthy();
    expect((marker as { count: number }).count).toBeGreaterThan(0);
    expect(collapsed.filter((l) => l.type !== 'collapsed' && (l as { type: string }).type === 'same')).toHaveLength(6);
  });

  it('mid-length runs (context+1 .. 2*context) never duplicate lines', () => {
    // regression: independent head/tail slices overlapped for runs between
    // context and 2*context, emitting the middle lines twice.
    for (const runLen of [4, 5, 6]) {
      const same = Array(runLen).fill('s');
      const d = ok(same.concat(['L']).join('\n'), same.concat(['R']).join('\n'));
      const collapsed = collapseUnchanged(d.lines, 3);
      const sameCount = collapsed.filter((l) => l.type === 'same').length;
      expect(sameCount).toBe(runLen);
      expect(collapsed.some((l) => l.type === 'collapsed')).toBe(false);
    }
  });

  it('runs longer than 2*context collapse without duplication or loss', () => {
    const same = Array(20).fill('s');
    const d = ok(same.concat(['L']).join('\n'), same.concat(['R']).join('\n'));
    const collapsed = collapseUnchanged(d.lines, 3);
    const sameCount = collapsed.filter((l) => l.type === 'same').length;
    const hidden = collapsed.filter((l) => l.type === 'collapsed').reduce((acc, l) => acc + (l as { count: number }).count, 0);
    expect(sameCount + hidden).toBe(20);
  });

  it('short diffs pass through uncollapsed', () => {
    const d = ok('a\nb', 'a\nc');
    const collapsed = collapseUnchanged(d.lines, 3);
    expect(collapsed.every((l) => l.type !== 'collapsed')).toBe(true);
  });
});

describe('line-ending normalization (the CRLF trap)', () => {
  it('CRLF vs LF twins do NOT light up every line', () => {
    const r = diffLines('a\nb\nc', 'a\r\nb\r\nc');
    if ('lines' in r) {
      expect(r.addedCount).toBe(0);
      expect(r.removedCount).toBe(0);
    }
  });

  it('a real change inside CRLF input is still detected', () => {
    const r = diffLines('a\r\nb\r\nc', 'a\r\nX\r\nc');
    if ('lines' in r) {
      expect(r.removedCount).toBe(1);
      expect(r.addedCount).toBe(1);
      const sameLines = r.lines.filter((l) => l.type === 'same').map((l) => l.text);
      expect(sameLines).toEqual(['a', 'c']);
    }
  });
});
