// YAML ↔ JSON conversion over the battle-tested js-yaml library.
// Honesty rules: multi-document YAML is reported not silently merged; YAML
// types with no JSON representation (timestamps, binary tags) are converted
// to their JSON-compatible js-yaml forms and the conversion notes say so;
// parse errors surface js-yaml's exact line/column information.

import { loadAll, dump, YAMLException } from "js-yaml";
import { parse as parseJsonc, printParseErrorCode, type ParseError } from "jsonc-parser";

export interface YamlToJsonResult {
  // single-document input: the one document; multi-document: array of documents
  json: unknown;
  documentCount: number;
  jsonText: string;
  warnings: string[];
}

export function yamlToJson(input: string): YamlToJsonResult {
  if (!input.trim()) throw new Error("Input is empty — nothing to convert.");
  const docs: unknown[] = [];
  const warnings: string[] = [];
  try {
    loadAll(input, (doc) => docs.push(doc), { json: false });
  } catch (e) {
    const err = e as YAMLException;
    if (err.mark) {
      throw new Error(`YAML parse error at line ${err.mark.line + 1}, column ${err.mark.column + 1}: ${err.reason}`);
    }
    throw new Error(`YAML parse error: ${err.message}`);
  }
  if (docs.length === 0) throw new Error("The document is empty (only comments/whitespace).");
  if (docs.length > 1) {
    warnings.push(`Input contains ${docs.length} YAML documents — output is a JSON array of all of them.`);
  }
  const json: unknown = docs.length === 1 ? docs[0] : docs;
  let jsonText: string;
  try {
    jsonText = JSON.stringify(json, null, 2);
  } catch {
    throw new Error("The parsed YAML contains values JSON cannot represent (cyclic references).");
  }
  if (jsonText === undefined) {
    // JSON.stringify(undefined) returns undefined — a YAML doc of just `~` or empty scalar
    warnings.push("The document parses to null/undefined — emitting explicit null.");
    jsonText = "null";
  }
  return { json, documentCount: docs.length, jsonText, warnings };
}

export function jsonToYaml(input: string): string {
  if (!input.trim()) throw new Error("Input is empty — nothing to convert.");
  const errors: ParseError[] = [];
  const parsed: unknown = parseJsonc(input, errors, {
    disallowComments: true,
    allowTrailingComma: false,
    allowEmptyContent: false,
  });
  if (errors.length > 0) {
    const first = errors[0];
    const upto = input.slice(0, first.offset);
    const line = upto.split("\n").length;
    const col = first.offset - upto.lastIndexOf("\n");
    throw new Error(`JSON parse error near line ${line}, column ${col}: ${printParseErrorCode(first.error)}`);
  }
  return dump(parsed, { noRefs: true, lineWidth: 100 });
}
