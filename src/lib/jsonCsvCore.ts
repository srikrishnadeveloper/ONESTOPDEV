// JSON ↔ CSV conversion. The hard parts of CSV are not the commas — they are
// embedded delimiters, quotes, newlines inside values, and ragged rows. This
// core implements RFC 4180-style quoting both directions and is honest about
// what JSON shapes are tabular enough to convert.

// ---------- CSV escaping/parsing ----------

export function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

// RFC 4180 parser: handles quoted fields, escaped quotes, embedded newlines.
export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;
  const text = input;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      // handle \r\n as one terminator
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  // trailing field/row (input not ending in newline)
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  // drop a fully-empty trailing row from a final newline
  if (rows.length > 0 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "") {
    rows.pop();
  }
  return rows;
}

// ---------- JSON → CSV ----------

export interface JsonToCsvResult {
  csv: string | null;
  error: string | null;
}

// Only arrays of flat objects are honestly tabular. Nested objects/arrays as
// values are rejected rather than stringified into misleading "[object Object]".
export function jsonToCsv(jsonText: string): JsonToCsvResult {
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch (e) {
    return { csv: null, error: `Invalid JSON: ${(e as Error).message}` };
  }
  if (!Array.isArray(data)) {
    return { csv: null, error: "CSV conversion needs a JSON array of objects — a single object or scalar has no honest table shape." };
  }
  if (data.length === 0) {
    return { csv: null, error: "The array is empty — there are no rows to convert." };
  }
  for (const [idx, item] of data.entries()) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return { csv: null, error: `Row ${idx + 1} is not a flat object — nested or scalar rows have no honest CSV representation.` };
    }
    for (const [key, value] of Object.entries(item as Record<string, unknown>)) {
      if (typeof value === "object" && value !== null) {
        return { csv: null, error: `Row ${idx + 1} key "${key}" holds a nested value — flatten the structure first; stringifying it would be misleading.` };
      }
    }
  }
  // union of keys in first-seen order
  const keys: string[] = [];
  for (const item of data as Array<Record<string, unknown>>) {
    for (const key of Object.keys(item)) {
      if (!keys.includes(key)) keys.push(key);
    }
  }
  const lines = [keys.map(csvEscape).join(",")];
  for (const item of data as Array<Record<string, unknown>>) {
    lines.push(keys.map((k) => {
      const v = item[k];
      if (v === undefined || v === null) return "";
      if (typeof v === "boolean") return v ? "true" : "false";
      return csvEscape(String(v));
    }).join(","));
  }
  return { csv: lines.join("\n"), error: null };
}

// ---------- CSV → JSON ----------

export interface CsvToJsonResult {
  json: string | null;
  error: string | null;
}

export function csvToJson(csvText: string): CsvToJsonResult {
  if (csvText.trim().length === 0) return { json: null, error: null };
  const rows = parseCsv(csvText);
  if (rows.length === 0) return { json: null, error: "No rows found." };
  const header = rows[0];
  if (header.length === 0 || header.every((h) => h.trim() === "")) {
    return { json: null, error: "The first row must be a header with at least one non-empty column name." };
  }
  const dataRows = rows.slice(1);
  if (dataRows.length === 0) return { json: "[]", error: null };
  const out: Array<Record<string, string>> = [];
  for (const [idx, row] of dataRows.entries()) {
    if (row.length !== header.length) {
      return {
        json: null,
        error: `Row ${idx + 2} has ${row.length} fields but the header has ${header.length} — ragged rows would silently misalign columns.`,
      };
    }
    const obj: Record<string, string> = {};
    header.forEach((h, i) => {
      obj[h] = row[i];
    });
    out.push(obj);
  }
  return { json: JSON.stringify(out, null, 2), error: null };
}
