// Markdown table parsing + aligned formatting. Scope honesty: pipe tables
// (GFM), not grid/simple tables. Escaped pipes (\|) inside cells are honored.

export interface ParsedTable {
  header: string[];
  alignments: ('left' | 'center' | 'right' | 'none')[];
  rows: string[][];
}

export function splitRow(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let escaped = false;
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const ch of trimmed) {
    if (escaped) {
      current += ch === '|' ? '|' : `\\${ch}`;
      escaped = false;
    } else if (ch === '\\') {
      escaped = true;
    } else if (ch === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (escaped) current += '\\';
  cells.push(current.trim());
  return cells;
}

function isDelimiterRow(line: string): boolean {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) && line.includes('-');
}

export function parseTable(input: string): ParsedTable | { error: string } {
  const lines = input.trim().split('\n').filter((l) => l.trim() !== '');
  if (lines.length < 2) {
    return { error: 'A markdown table needs at least a header row and a delimiter row.' };
  }
  if (!isDelimiterRow(lines[1])) {
    return { error: 'Row 2 must be the delimiter (e.g. | --- | --- |).' };
  }
  const header = splitRow(lines[0]);
  if (header.length === 0 || header.every((c) => c === '')) {
    return { error: 'The header row is empty.' };
  }
  const alignments = splitRow(lines[1]).map((cell) => {
    const c = cell.replace(/\s/g, '');
    const left = c.startsWith(':');
    const right = c.endsWith(':');
    if (left && right) return 'center' as const;
    if (right) return 'right' as const;
    if (left) return 'left' as const;
    return 'none' as const;
  });
  const rows = lines.slice(2).map((l) => splitRow(l));
  const width = header.length;
  const ragged = rows.findIndex((r) => r.length !== width);
  if (ragged !== -1) {
    return { error: `Row ${ragged + 3} has ${rows[ragged].length} cells but the header has ${width} — every row must match.` };
  }
  if (alignments.length !== width) {
    return { error: 'The delimiter row cell count does not match the header.' };
  }
  return { header, alignments, rows };
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|');
}

export function formatTable(table: ParsedTable): string {
  const width = table.header.length;
  const colWidths = Array.from({ length: width }, (_, col) => {
    // Width is source-text width after escaping. Escaped pipes are two source
    // characters, and ignoring that extra character visibly breaks the columns
    // this tool exists to align.
    let w = escapeCell(table.header[col]).length;
    for (const row of table.rows) w = Math.max(w, escapeCell(row[col]).length);
    return Math.max(w, 3); // delimiter minimum: ---
  });

  const pad = (text: string, col: number) => {
    const w = colWidths[col];
    const align = table.alignments[col];
    const diff = w - text.length;
    if (diff <= 0) return text;
    if (align === 'right') return ' '.repeat(diff) + text;
    if (align === 'center') {
      const leftPad = Math.floor(diff / 2);
      return ' '.repeat(leftPad) + text + ' '.repeat(diff - leftPad);
    }
    return text + ' '.repeat(diff);
  };

  const delimCell = (col: number) => {
    const w = colWidths[col];
    const align = table.alignments[col];
    if (align === 'center') return ':' + '-'.repeat(w - 2) + ':';
    if (align === 'right') return '-'.repeat(w - 1) + ':';
    if (align === 'left') return ':' + '-'.repeat(w - 1);
    return '-'.repeat(w);
  };

  const renderRow = (cells: string[]) =>
    '| ' + cells.map((c, i) => pad(escapeCell(c), i)).join(' | ') + ' |';

  const out = [
    renderRow(table.header),
    '| ' + colWidths.map((_, col) => delimCell(col)).join(' | ') + ' |',
    ...table.rows.map(renderRow),
  ];
  return out.join('\n');
}

export function formatMarkdownTable(input: string): { output: string } | { error: string } {
  const parsed = parseTable(input);
  if ('error' in parsed) return parsed;
  return { output: formatTable(parsed) };
}
