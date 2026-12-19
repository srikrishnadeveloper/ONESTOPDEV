// Pure HTML→JSX conversion core extracted from HtmlToJsxConverter.
// Uses the platform's real HTML parser — regex rewriting cannot distinguish
// markup from text, quoted attribute values, comments, or nested tags and
// routinely corrupts valid HTML. DOM-dependent: tests run under jsdom.

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr',
]);

const ATTRIBUTE_NAME_MAP: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  srcset: 'srcSet',
  usemap: 'useMap',
  autofocus: 'autoFocus',
  autocomplete: 'autoComplete',
  autocapitalize: 'autoCapitalize',
  crossorigin: 'crossOrigin',
  datetime: 'dateTime',
  enctype: 'encType',
  formaction: 'formAction',
  frameborder: 'frameBorder',
  marginheight: 'marginHeight',
  marginwidth: 'marginWidth',
  novalidate: 'noValidate',
  viewbox: 'viewBox',
};

const BOOLEAN_ATTRIBUTES = new Set([
  'allowFullScreen', 'async', 'autoFocus', 'autoPlay', 'checked', 'controls',
  'default', 'defer', 'disabled', 'hidden', 'loop', 'multiple', 'muted',
  'noValidate', 'open', 'readOnly', 'required', 'reversed', 'selected',
]);

function jsString(value: string): string {
  return JSON.stringify(value);
}

function styleAttributeToJsx(element: Element): string {
  const style = (element as HTMLElement).style;
  const declarations: string[] = [];
  for (let i = 0; i < style.length; i++) {
    const property = style.item(i);
    const camelProperty = property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
    declarations.push(`${camelProperty}: ${jsString(style.getPropertyValue(property).trim())}`);
  }
  return `style={{${declarations.join(', ')}}}`;
}

function eventAttributeName(attributeName: string): string {
  return `on${attributeName.slice(2).charAt(0).toUpperCase()}${attributeName.slice(3)}`;
}

function escapeJsxComment(comment: string): string {
  return comment.replace(/\*\//g, '* /');
}

function textToJsx(text: string, preserveWhitespace: boolean): string | null {
  if (!text) return null;
  if (!preserveWhitespace && !text.trim()) {
    // Inter-element whitespace is significant in inline HTML. Preserve its
    // collapsed rendering effect without carrying source indentation into JSX.
    return '{" "}';
  }
  const normalized = preserveWhitespace ? text : text.replace(/\s+/g, ' ');
  return `{${jsString(normalized)}}`;
}

function nodeToJsx(node: Node, depth = 0, preserveWhitespace = false): string {
  const indent = '  '.repeat(depth);

  if (node.nodeType === Node.TEXT_NODE) {
    const text = textToJsx(node.textContent || '', preserveWhitespace);
    return text ? `${indent}${text}\n` : '';
  }

  if (node.nodeType === Node.COMMENT_NODE) {
    return `${indent}{/*${escapeJsxComment(node.textContent || '')}*/}\n`;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const element = node as Element;
  const tagName = element.tagName.toLowerCase();
  const nextPreserveWhitespace = preserveWhitespace || tagName === 'pre' || tagName === 'textarea';
  const attributes: string[] = [];

  for (const attribute of Array.from(element.attributes)) {
    const originalName = attribute.name.toLowerCase();
    let name = ATTRIBUTE_NAME_MAP[originalName] || originalName;
    const value = attribute.value;

    if (originalName === 'style') {
      attributes.push(styleAttributeToJsx(element));
      continue;
    }

    if (/^on[a-z]+$/.test(originalName)) {
      name = eventAttributeName(originalName);
      attributes.push(`${name}={(event) => {\n${value}\n}}`);
      continue;
    }

    if (BOOLEAN_ATTRIBUTES.has(name) && value === '') {
      attributes.push(`${name}={true}`);
      continue;
    }

    attributes.push(`${name}=${jsString(value)}`);
  }

  const attributeSuffix = attributes.length > 0 ? ` ${attributes.join(' ')}` : '';
  const children = Array.from(element.childNodes)
    .map((child) => nodeToJsx(child, depth + 1, nextPreserveWhitespace))
    .join('');

  if (VOID_ELEMENTS.has(tagName) || children.length === 0) {
    return `${indent}<${tagName}${attributeSuffix} />\n`;
  }

  return `${indent}<${tagName}${attributeSuffix}>\n${children}${indent}</${tagName}>\n`;
}

export function convertHtmlFragmentToJsx(html: string): string {
  const template = document.createElement('template');
  template.innerHTML = html;

  const children = Array.from(template.content.childNodes)
    .map((child) => nodeToJsx(child, 1))
    .join('');

  return `<>\n${children}</>`;
}
