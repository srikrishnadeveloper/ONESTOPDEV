// JSON Schema validation over ajv — the reference implementation of the spec.
// Errors are rewritten into readable paths, never raw ajv internals.

import Ajv from "ajv";
import Ajv2019 from "ajv/dist/2019";
import Ajv2020 from "ajv/dist/2020";
import type { ErrorObject } from "ajv";
import addFormats from "ajv-formats";

export interface ValidationResult {
  valid: boolean;
  errors: { path: string; message: string }[];
  schemaError?: string;
  dataError?: string;
}

function compileSchema(schema: unknown) {
  let Validator = Ajv;
  if (schema && typeof schema === "object" && !Array.isArray(schema)) {
    const dialect = (schema as { $schema?: unknown }).$schema;
    if (typeof dialect === "string") {
      const normalized = dialect.replace(/#$/, "");
      if (normalized.endsWith("/draft/2020-12/schema")) Validator = Ajv2020 as typeof Ajv;
      else if (normalized.endsWith("/draft/2019-09/schema")) Validator = Ajv2019 as typeof Ajv;
      else if (!normalized.endsWith("/draft-07/schema")) {
        throw new Error(`Unsupported JSON Schema dialect "${dialect}". This validator supports draft-07, 2019-09, and 2020-12.`);
      }
    }
  }
  const ajv = new Validator({ allErrors: true, strict: false });
  addFormats(ajv);
  return ajv.compile(schema as object);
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
  let validate;
  try {
    validate = compileSchema(schema);
  } catch (e) {
    return { valid: false, errors: [], schemaError: `Schema is not a valid or supported JSON Schema: ${(e as Error).message}` };
  }
  const ok = validate(data) as boolean;
  if (ok) return { valid: true, errors: [] };
  const errors = ((validate.errors ?? []) as ErrorObject[]).map((e) => ({
    path: e.instancePath === "" ? "(root)" : e.instancePath,
    message: `${e.instancePath || "(root)"}: ${e.message} [${e.keyword}]`,
  }));
  return { valid: false, errors };
}
