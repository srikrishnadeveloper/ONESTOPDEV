// JSON Schema validation over ajv — the reference implementation of the spec.
// Errors are rewritten into readable paths, never raw ajv internals.

import Ajv, { ErrorObject } from "ajv";

export interface ValidationResult {
  valid: boolean;
  errors: { path: string; message: string }[];
  schemaError?: string;
  dataError?: string;
}

export function validateJson(schemaText: string, dataText: string): ValidationResult {
  let schema: unknown;
  let data: unknown;
  try {
    schema = JSON.parse(schemaText);
  } catch (e) {
    return { valid: false, errors: [], schemaError: `Schema is not valid JSON: ${(e as Error).message}` };
  }
  try {
    data = JSON.parse(dataText);
  } catch (e) {
    return { valid: false, errors: [], dataError: `Data is not valid JSON: ${(e as Error).message}` };
  }
  const ajv = new Ajv({ allErrors: true, strict: false });
  let validate;
  try {
    validate = ajv.compile(schema as object);
  } catch (e) {
    return { valid: false, errors: [], schemaError: `Schema is not a valid JSON Schema: ${(e as Error).message}` };
  }
  const ok = validate(data) as boolean;
  if (ok) return { valid: true, errors: [] };
  const errors = ((validate.errors ?? []) as ErrorObject[]).map((e) => ({
    path: e.instancePath === "" ? "(root)" : e.instancePath,
    message: `${e.instancePath || "(root)"}: ${e.message} [${e.keyword}]`,
  }));
  return { valid: false, errors };
}
