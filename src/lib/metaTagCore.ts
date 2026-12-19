/**
 * HTML escaping for generated meta-tag output. The generator interpolates
 * user input into two distinct HTML contexts, and each context has its own
 * correctness requirement:
 *
 * - Attribute values (`content="..."`): a raw double-quote terminates the
 *   attribute early, producing malformed or injection-shaped HTML.
 * - Element text (`<title>...</title>`): a raw `<` is parsed as a tag open,
 *   corrupting the document structure.
 *
 * Ampersands must be escaped in both contexts because `&quot;` typed by the
 * user would otherwise be reinterpreted as a quote when the generated markup
 * is pasted into a page. The escaping is deliberately minimal — escaping more
 * than necessary (e.g. apostrophes in double-quoted attributes) bloats the
 * output without changing what parses.
 */
export function escapeHtmlAttribute(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

export function escapeHtmlText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
