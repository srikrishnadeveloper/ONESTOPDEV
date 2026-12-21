// XML formatting and validation using the browser's native DOMParser.
// Honest limits: DOMParser error reporting is browser-specific; we extract
// what we can and never claim validity we can't verify. Formatting is a
// re-serialization with indentation — attributes are preserved, whitespace-
// mixed content is left inline to avoid corrupting significant whitespace.

export interface XmlResult {
  valid: boolean;
  error?: string;
  errorLine?: number;
  formatted?: string;
  rootTag?: string;
  elementCount?: number;
  depth?: number;
}

export function analyzeXml(input: string): XmlResult {
  const trimmed = input.trim();
  if (!trimmed) return { valid: false, error: 'Paste XML to inspect.' };
  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, 'application/xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    const text = errNode.textContent ?? '';
    const lineMatch = text.match(/line\s+(\d+)/i) ?? text.match(/Line Number\s+(\d+)/i);
    return {
      valid: false,
      error: text.slice(0, 300).replace(/\s+/g, ' ').trim() || 'XML parse error',
      errorLine: lineMatch ? parseInt(lineMatch[1], 10) : undefined,
    };
  }
  let elementCount = 0;
  let depth = 0;
  const walk = (node: Element, d: number) => {
    elementCount += 1;
    depth = Math.max(depth, d);
    for (const child of node.children) walk(child, d + 1);
  };
  walk(doc.documentElement, 1);
  return {
    valid: true,
    rootTag: doc.documentElement.tagName,
    elementCount,
    depth,
  };
}

const XML_ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
};
export function escapeXmlText(s: string): string {
  return s.replace(/[&<>"']/g, (c) => XML_ESCAPES[c]);
}

export function formatXml(input: string, indent = 2): { formatted: string } | { error: string } {
  const analysis = analyzeXml(input);
  if (!analysis.valid) return { error: analysis.error ?? 'Invalid XML' };
  const parser = new DOMParser();
  const doc = parser.parseFromString(input.trim(), 'application/xml');
  const pad = (n: number) => ' '.repeat(n * indent);

  const serialize = (node: Element, level: number): string => {
    const attrs = [...node.attributes].map((a) => ` ${a.name}="${escapeXmlText(a.value)}"`).join('');
    const elementChildren = [...node.children];
    const textChunks = [...node.childNodes]
      .filter((n) => n.nodeType === 3) // TEXT_NODE
      .map((n) => (n.textContent ?? '').trim())
      .filter(Boolean);

    if (elementChildren.length === 0 && textChunks.length === 0) {
      return `${pad(level)}<${node.tagName}${attrs}/>`;
    }
    // Mixed content (elements + text) — keep inline to preserve semantics
    if (elementChildren.length > 0 && textChunks.length > 0) {
      const inner = [...node.childNodes].map((n) =>
        n.nodeType === 3 ? escapeXmlText(n.textContent ?? '') : serialize(n as Element, 0).trim(),
      ).join('');
      return `${pad(level)}<${node.tagName}${attrs}>${inner}</${node.tagName}>`;
    }
    if (elementChildren.length === 0) {
      return `${pad(level)}<${node.tagName}${attrs}>${escapeXmlText(textChunks.join(' '))}</${node.tagName}>`;
    }
    const inner = elementChildren.map((c) => serialize(c, level + 1)).join('\n');
    return `${pad(level)}<${node.tagName}${attrs}>\n${inner}\n${pad(level)}</${node.tagName}>`;
  };

  const decl = input.trim().match(/^<\?xml[^?]*\?>/)?.[0];
  const body = serialize(doc.documentElement, 0);
  return { formatted: decl ? `${decl}\n${body}` : body };
}
