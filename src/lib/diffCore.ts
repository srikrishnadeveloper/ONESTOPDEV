// Line-based text diff core. LCS via dynamic programming over line counts —
// honest about scale: inputs are capped because quadratic memory is real.

export type DiffLineType = 'same' | 'added' | 'removed';
export interface DiffLine {
  type: DiffLineType;
  text: string;
  leftNumber?: number;
  rightNumber?: number;
}

export const MAX_LINES = 2000;

export interface DiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

function splitLines(text: string): string[] {
  if (text === '') return [];
  // Normalize line endings before comparing: a CRLF file diffed against its
  // LF twin must not light up every line as changed — the stray \r made
  // line-ending-only differences look like content changes, which is the
  // single most common real-world input for a web diff tool.
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
}

// Classic LCS backtrack producing a minimal-length edit script (in lines).
// Not a patience/Myers histogram diff — for utility-scale inputs the output
// is equivalent in practice, and correctness here is exactness of the LCS,
// not heuristics about readability.
export function diffLines(leftText: string, rightText: string): DiffResult | { error: string } {
  const left = splitLines(leftText);
  const right = splitLines(rightText);
  if (left.length > MAX_LINES || right.length > MAX_LINES) {
    return { error: `Inputs are capped at ${MAX_LINES} lines each — larger diffs belong in git.` };
  }
  const m = left.length;
  const n = right.length;

  // dp[i][j] = LCS length of left[i:] and right[j:]
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = left[i] === right[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  while (i < m && j < n) {
    if (left[i] === right[j]) {
      lines.push({ type: 'same', text: left[i], leftNumber: i + 1, rightNumber: j + 1 });
      unchangedCount++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'removed', text: left[i], leftNumber: i + 1 });
      removedCount++;
      i++;
    } else {
      lines.push({ type: 'added', text: right[j], rightNumber: j + 1 });
      addedCount++;
      j++;
    }
  }
  while (i < m) {
    lines.push({ type: 'removed', text: left[i], leftNumber: i + 1 });
    removedCount++;
    i++;
  }
  while (j < n) {
    lines.push({ type: 'added', text: right[j], rightNumber: j + 1 });
    addedCount++;
    j++;
  }

  return { lines, addedCount, removedCount, unchangedCount };
}

// Collapse long runs of unchanged lines for display, keeping `context` lines
// around every change — the readable part of a large mostly-same diff.
export function collapseUnchanged(lines: DiffLine[], context = 3): (DiffLine | { type: 'collapsed'; count: number })[] {
  const out: (DiffLine | { type: 'collapsed'; count: number })[] = [];
  let runStart = -1;
  let runLength = 0;

  const flush = () => {
    if (runLength === 0) return;
    // Runs shorter than twice the context render in full — slicing head+tail
    // independently would overlap and DUPLICATE the middle lines.
    if (runLength <= context * 2) {
      out.push(...lines.slice(runStart, runStart + runLength));
      return;
    }
    const head = lines.slice(runStart, runStart + context);
    const tail = lines.slice(runStart + runLength - context, runStart + runLength);
    const hidden = runLength - head.length - tail.length;
    out.push(...head);
    if (hidden > 0) out.push({ type: 'collapsed', count: hidden });
    out.push(...tail);
  };

  lines.forEach((line, idx) => {
    if (line.type === 'same') {
      if (runLength === 0) runStart = idx;
      runLength++;
    } else {
      flush();
      runLength = 0;
      out.push(line);
    }
  });
  flush();
  return out;
}
