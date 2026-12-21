// TOML <-> JSON conversion over smol-toml — the zero-dependency,
// spec-compliant (TOML 1.0) library. Hand-rolling TOML is hopeless: inline
// tables, dotted keys, multiline strings, date types. Serialization direction
// (JSON -> TOML) only supports the JSON data model; TOML dates become
// ISO strings when converted to JSON, and do not round-trip back to dates.

import * as toml from "smol-toml";

export interface TomlResult {
  output?: string;
  error?: string;
}

export function tomlToJson(input: string): TomlResult {
  if (!input.trim()) return { error: "Paste TOML to convert" };
  try {
    const parsed = toml.parse(input);
    return { output: JSON.stringify(parsed, null, 2) };
  } catch (e) {
    return { error: `Invalid TOML: ${(e as Error).message}` };
  }
}

// JSON types with no TOML representation — honest rejection beats silent loss.
function checkSerializable(value: unknown, path: string): string | null {
  if (value === undefined) return `${path}: undefined cannot exist in JSON-parse output but is rejected here defensively`;
  if (value === null) return `${path}: TOML has no null type — the key would silently vanish, so the conversion is refused instead`;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const err = checkSerializable(value[i], `${path}[${i}]`);
      if (err) return err;
    }
    return null;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const err = checkSerializable(v, path ? `${path}.${k}` : k);
      if (err) return err;
    }
    return null;
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    return `${path}: non-finite numbers cannot appear in JSON input but are rejected defensively`;
  }
  return null;
}

export function jsonToToml(input: string): TomlResult {
  if (!input.trim()) return { error: "Paste JSON to convert" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    return { error: `Invalid JSON: ${(e as Error).message}` };
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { error: "TOML documents must be a table at the top level — paste a JSON object, not an array or scalar" };
  }
  const unserializable = checkSerializable(parsed, "");
  if (unserializable) return { error: `Cannot represent in TOML — ${unserializable}` };
  try {
    return { output: toml.stringify(parsed as Parameters<typeof toml.stringify>[0]) };
  } catch (e) {
    return { error: `Cannot serialize: ${(e as Error).message}` };
  }
}
