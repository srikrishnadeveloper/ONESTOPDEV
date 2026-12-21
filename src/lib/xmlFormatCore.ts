// XML formatting and validation using the browser's native DOMParser.
// Honest limits: DOMParser error reporting is browser-specific; we extract
// what we can and never claim validity we can't verify. Formatting is a
// conservative re-serialization: insignificant element whitespace is indented,
// but comments, CDATA, processing instructions, mixed content, and significant
// text whitespace are preserved rather than silently discarded.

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

const TEXT_NODE = 3;
const CDATA_SECTION_NODE = 4;
const PROCESSING_INSTRUCTION_NODE = 7;
const COMMENT_NODE = 8;
const DOCUMENT_TYPE_NODE = 10;

function serializeDoctype(input: string): string | undefined {
  const start = input.indexOf('<!DOCTYPE');
  if (start < 0) return undefined;
  let quote: string | undefined;
  let subsetDepth = 0;
  for (let i = start + '<!DOCTYPE'.length; i < input.length; i += 1) {
    const c = input[i];
    if (quote) {
      if (c === quote) quote = undefined;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '[') subsetDepth += 1;
    else if (c === ']') subsetDepth = Math.max(0, subsetDepth - 1);
    else if (c === '>' && subsetDepth === 0) return input.slice(start, i + 1);
  }
  return undefined;
}

function serializeOtherNode(node: Node): string {
  if (node.nodeType === CDATA_SECTION_NODE) return `<![CDATA[${node.nodeValue ?? ''}]]>`;
  if (node.nodeType === COMMENT_NODE) return `<!--${node.nodeValue ?? ''}-->`;
  if (node.nodeType === PROCESSING_INSTRUCTION_NODE) {
    const pi = node as ProcessingInstruction;
    return `<?${pi.target}${pi.data ? ` ${pi.data}` : ''}?>`;
  }
  return new XMLSerializer().serializeToString(node);
}

function isSignificantInlineNode(node: Node): boolean {
  if (node.nodeType === TEXT_NODE) return (node.textContent ?? '').trim().length > 0;
  return node.nodeType === CDATA_SECTION_NODE
    || node.nodeType === COMMENT_NODE
    || node.nodeType === PROCESSING_INSTRUCTION_NODE;
}

function serializeAny(node: Node, level: number, indent: number, forceInline: boolean, preserveSpace: boolean): string {
  if (node.nodeType === TEXT_NODE) return escapeXmlText(node.textContent ?? '');
  if (node.nodeType !== 1) return serializeOtherNode(node);
  return serializeElement(node as Element, level, indent, forceInline, preserveSpace);
}

function serializeElement(node: Element, level: number, indent: number, forceInline: boolean, inheritedPreserve: boolean): string {
  const pad = (n: number) => ' '.repeat(n * indent);
  const attrs = [...node.attributes].map((a) => ` ${a.name}="${escapeXmlText(a.value)}"`).join('');
  const children = [...node.childNodes];
  if (children.length === 0) return `${pad(level)}<${node.tagName}${attrs}/>`;

  const preserveSpace = inheritedPreserve || node.getAttribute('xml:space') === 'preserve';
  const significantInline = children.some(isSignificantInlineNode);
  const inline = forceInline || preserveSpace || significantInline;
  if (inline) {
    const inner = children.map((child) => serializeAny(child, 0, indent, true, preserveSpace)).join('');
    return `${pad(level)}<${node.tagName}${attrs}>${inner}</${node.tagName}>`;
  }

  // At this point only elements and whitespace-only text remain, so the
  // whitespace is exactly the insignificant indentation a formatter may rewrite.
  const elementChildren = children.filter((child) => child.nodeType === 1);
  const inner = elementChildren.map((child) => serializeAny(child, level + 1, indent, false, preserveSpace)).join('\n');
  return `${pad(level)}<${node.tagName}${attrs}>\n${inner}\n${pad(level)}</${node.tagName}>`;
}

export function formatXml(input: string, indent = 2): { formatted: string } | { error: string } {
  const analysis = analyzeXml(input);
  if (!analysis.valid) return { error: analysis.error ?? 'Invalid XML' };
  const parser = new DOMParser();
  const trimmed = input.trim();
  const doc = parser.parseFromString(trimmed, 'application/xml');
  const decl = trimmed.match(/^<\?xml[\s\S]*?\?>/)?.[0];
  const doctype = doc.doctype ? serializeDoctype(trimmed) : undefined;
  const parts: string[] = [];
  if (decl) parts.push(decl);
  if (doctype) parts.push(doctype);
  for (const child of doc.childNodes) {
    if (child.nodeType === DOCUMENT_TYPE_NODE) continue;
    if (child.nodeType === TEXT_NODE && !(child.textContent ?? '').trim()) continue;
    parts.push(serializeAny(child, 0, indent, false, false));
  }
  return { formatted: parts.join('\n') };
}
