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

interface CsvParseResult {
  rows: string[][];
  error: string | null;
}

// RFC 4180 parser: handles quoted fields, escaped quotes and embedded newlines,
// while rejecting malformed quoting instead of silently deleting quote characters.
function parseCsvDetailed(input: string): CsvParseResult {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let quoteClosed = false;
  const text = input;

  const rowNumber = () => rows.length + 1;
  const endField = () => {
    row.push(field);
    field = "";
    quoteClosed = false;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  let i = 0;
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
        quoteClosed = true;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      if (field.length === 0 && !quoteClosed) {
        inQuotes = true;
        i += 1;
        continue;
      }
      return { rows, error: `Malformed CSV on row ${rowNumber()}: a quote must start a quoted field or be doubled inside one.` };
    }
    if (quoteClosed && ch !== "," && ch !== "\n" && ch !== "\r") {
      return { rows, error: `Malformed CSV on row ${rowNumber()}: characters after a closing quote make the field ambiguous.` };
    }
    if (ch === ",") {
      endField();
      i += 1;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      endRow();
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }

  if (inQuotes) {
    return { rows, error: `Malformed CSV: the quoted field on row ${rowNumber()} never closes.` };
  }
  if (field.length > 0 || row.length > 0 || quoteClosed) {
    endRow();
  }
  return { rows, error: null };
}

// Strict convenience API for valid CSV. Use csvToJson when an honest error
// result is needed rather than an exception.
export function parseCsv(input: string): string[][] {
  const parsed = parseCsvDetailed(input);
  if (parsed.error) throw new Error(parsed.error);
  return parsed.rows;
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
  let rows: string[][];
  try {
    rows = parseCsv(csvText);
  } catch (error) {
    return { json: null, error: (error as Error).message };
  }
  if (rows.length === 0) return { json: null, error: "No rows found." };
  const header = rows[0];
  if (header.length === 0 || header.every((h) => h.trim() === "")) {
    return { json: null, error: "The first row must be a header with at least one non-empty column name." };
  }
  const duplicate = header.find((name, index) => header.indexOf(name) !== index);
  if (duplicate !== undefined) {
    return { json: null, error: `Duplicate header "${duplicate}" would overwrite a column in JSON output — rename one header first.` };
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
