// JSON Schema inference: given example JSON, infer a draft-07-ish schema.
// The honest constraints: inference from samples is always a guess — optional
// fields can't be distinguished from always-present ones with one sample, and
// integer-vs-number is per-value. We merge multiple object instances in arrays
// so optional detection works there.

export type JsonValue = null | boolean | number | string | JsonValue[] | { [k: string]: JsonValue };

export interface SchemaNode {
  type?: string | string[];
  properties?: Record<string, SchemaNode>;
  required?: string[];
  items?: SchemaNode;
  enum?: JsonValue[];
  format?: string;
}

const typeOf = (v: JsonValue): string => {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v; // boolean | string | object
};

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
// JSON Schema draft-07 points at RFC 3339: date-time requires an offset,
// and the calendar/clock fields must describe a real instant rather than
// merely having the right punctuation shape.
const DATE_TIME_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URI_RE = /^https?:\/\/[^\s]+$/;

function isValidDateParts(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  return day <= days;
}

function isValidDate(s: string): boolean {
  const m = s.match(DATE_RE);
  return !!m && isValidDateParts(Number(m[1]), Number(m[2]), Number(m[3]));
}

function isValidDateTime(s: string): boolean {
  const m = s.match(DATE_TIME_RE);
  if (!m) return false;
  if (!isValidDateParts(Number(m[1]), Number(m[2]), Number(m[3]))) return false;
  if (Number(m[4]) > 23 || Number(m[5]) > 59 || Number(m[6]) > 59) return false;
  const offset = m[8];
  if (offset !== 'Z') {
    const om = offset.match(/^[+-](\d{2}):(\d{2})$/);
    if (!om || Number(om[1]) > 23 || Number(om[2]) > 59) return false;
  }
  return true;
}

function detectFormat(s: string): string | undefined {
  if (isValidDateTime(s)) return 'date-time';
  if (isValidDate(s)) return 'date';
  if (EMAIL_RE.test(s)) return 'email';
  if (URI_RE.test(s)) return 'uri';
  return undefined;
}

function inferValue(v: JsonValue): SchemaNode {
  const t = typeOf(v);
  if (t === 'array') {
    const arr = v as JsonValue[];
    if (arr.length === 0) return { type: 'array' };
    // merge item schemas across all elements
    let merged: SchemaNode | undefined;
    for (const item of arr) {
      const itemSchema = inferValue(item);
      merged = merged === undefined ? itemSchema : mergeSchema(merged, itemSchema);
    }
    return { type: 'array', items: merged };
  }
  if (t === 'object') {
    const obj = v as Record<string, JsonValue>;
    const properties: Record<string, SchemaNode> = {};
    for (const [k, val] of Object.entries(obj)) properties[k] = inferValue(val);
    return { type: 'object', properties, required: Object.keys(obj).sort() };
  }
  if (t === 'string') {
    const node: SchemaNode = { type: 'string' };
    const fmt = detectFormat(v as string);
    if (fmt) node.format = fmt;
    return node;
  }
  if (t === 'integer') return { type: 'integer' };
  return { type: t };
}

// Merge two schemas describing the same position. Keys present in only one
// object's properties make that key non-required in the merged object.
export function mergeSchema(a: SchemaNode, b: SchemaNode): SchemaNode {
  const typeSet = new Set<string>();
  for (const t of [a.type, b.type]) {
    if (Array.isArray(t)) t.forEach((x) => typeSet.add(x));
    else if (t) typeSet.add(t);
  }
  if (typeSet.has('number') && typeSet.has('integer')) typeSet.delete('integer');
  const types = [...typeSet].sort();
  const out: SchemaNode = { type: types.length === 1 ? types[0] : types };

  if (a.properties || b.properties) {
    const keys = new Set([...Object.keys(a.properties ?? {}), ...Object.keys(b.properties ?? {})]);
    const properties: Record<string, SchemaNode> = {};
    for (const k of keys) {
      const pa = a.properties?.[k];
      const pb = b.properties?.[k];
      properties[k] = pa && pb ? mergeSchema(pa, pb) : (pa ?? pb)!;
    }
    // required = intersection of required keys (keys missing in either sample are optional)
    const ra = new Set(a.required ?? []);
    const rb = new Set(b.required ?? []);
    const required = [...ra].filter((k) => rb.has(k)).sort();
    out.properties = properties;
    if (required.length) out.required = required;
  }
  if (a.items || b.items) {
    out.items = a.items && b.items ? mergeSchema(a.items, b.items) : (a.items ?? b.items);
  }
  // format survives only when both agree
  if (a.format && a.format === b.format) out.format = a.format;
  return out;
}

export function inferSchema(jsonText: string): SchemaNode | { error: string } {
  const trimmed = jsonText.trim();
  if (!trimmed) return { error: 'Paste example JSON to infer a schema from.' };
  let value: JsonValue;
  try {
    value = JSON.parse(trimmed);
  } catch (e) {
    return { error: `Invalid JSON: ${(e as Error).message}` };
  }
  return inferValue(value);
}
