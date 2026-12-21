// JSONPath evaluation over jsonpath-plus — the maintained implementation.
// Honest about dialect: jsonpath-plus implements the original Goessner-style
// JSONPath with extensions, predating RFC 9535. Do not claim RFC conformance.

import { JSONPath } from "jsonpath-plus";

export interface JsonPathResult {
  matches?: { path: string; value: unknown }[];
  matchCount?: number;
  error?: string;
  jsonError?: string;
}

const MAX_MATCHES = 500;

export function evaluateJsonPath(jsonText: string, pathExpression: string): JsonPathResult {
  if (!pathExpression.trim()) return { error: "Enter a JSONPath expression (e.g. $.store.book[*].author)" };
  let json: unknown;
  try {
    json = JSON.parse(jsonText);
  } catch (e) {
    return { jsonError: `Document is not valid JSON: ${(e as Error).message}` };
  }
  const rootOnly = pathExpression.trim() === "$";
  if (rootOnly) {
    // jsonpath-plus drops falsy scalar roots (null/false/0/""), but `$` is a
    // valid root match for every JSON document, scalar or otherwise.
    return { matches: [{ path: "$", value: json }], matchCount: 1 };
  }
  if (json === null || typeof json !== "object") {
    // A scalar root has no object members or array items to descend into.
    return { matches: [], matchCount: 0 };
  }

  let result;
  try {
    result = JSONPath({
      path: pathExpression,
      json: json as object,
      resultType: "all",
      eval: "safe", // sandboxed evaluator: enables filters/scripts but blocks constructor-chain escapes
    });
  } catch (e) {
    return { error: `Invalid JSONPath expression: ${(e as Error).message.split("\n")[0]}` };
  }
  const items = Array.isArray(result) ? (result as { path: string; value: unknown }[]) : [];
  const truncated = items.length > MAX_MATCHES;
  const shown = truncated ? items.slice(0, MAX_MATCHES) : items;
  return {
    matches: shown.map((r) => ({
      path: typeof r.path === "string" ? r.path : String(r.path),
      value: r.value,
    })),
    matchCount: items.length,
    ...(truncated ? { error: `Showing first ${MAX_MATCHES} of ${items.length} matches` } : {}),
  };
}
