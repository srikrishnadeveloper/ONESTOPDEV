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

// SVG is case-sensitive and JSX expects the camelCase forms — both for
// element names (linearGradient, clipPath, feGaussianBlur) and attributes
// (gradientUnits, stopColor, preserveAspectRatio). The HTML parser lowercases
// everything it hands back, so converting SVG without restoring proper case
// emits elements React treats as unknown tags: the graphic silently never
// renders. Keyed lowercase because that is what the parser returns.
const SVG_ELEMENT_CASE: Record<string, string> = {
  altglyph: 'altGlyph', altglyphdef: 'altGlyphDef', altglyphitem: 'altGlyphItem',
  animatecolor: 'animateColor', animatemotion: 'animateMotion', animatetransform: 'animateTransform',
  clippath: 'clipPath', feblend: 'feBlend', fecolormatrix: 'feColorMatrix',
  fecomponenttransfer: 'feComponentTransfer', fecomposite: 'feComposite',
  feconvolvematrix: 'feConvolveMatrix', fediffuselighting: 'feDiffuseLighting',
  fedisplacementmap: 'feDisplacementMap', fedistantlight: 'feDistantLight',
  fedropshadow: 'feDropShadow', feflood: 'feFlood', fefunca: 'feFuncA',
  fefuncb: 'feFuncB', fefuncg: 'feFuncG', fefuncr: 'feFuncR',
  fegaussianblur: 'feGaussianBlur', feimage: 'feImage', femerge: 'feMerge',
  femergenode: 'feMergeNode', femorphology: 'feMorphology', feoffset: 'feOffset',
  fepointlight: 'fePointLight', fespecularlighting: 'feSpecularLighting',
  fespotlight: 'feSpotLight', fetile: 'feTile', feturbulence: 'feTurbulence',
  foreignobject: 'foreignObject', glyphref: 'glyphRef', lineargradient: 'linearGradient',
  radialgradient: 'radialGradient', textpath: 'textPath',
};

const SVG_ATTRIBUTE_CASE: Record<string, string> = {
  attributename: 'attributeName', attributetype: 'attributeType',
  basefrequency: 'baseFrequency', baseprofile: 'baseProfile', calcmode: 'calcMode',
  clipathunits: 'clipPathUnits', clippathunits: 'clipPathUnits',
  contentscripttype: 'contentScriptType', contentstyletype: 'contentStyleType',
  diffuseconstant: 'diffuseConstant', edgemode: 'edgeMode',
  externalresourcesrequired: 'externalResourcesRequired', filterres: 'filterRes',
  filterunits: 'filterUnits', gradienttransform: 'gradientTransform',
  gradientunits: 'gradientUnits', kernelmatrix: 'kernelMatrix',
  kernelunitlength: 'kernelUnitLength', keypoints: 'keyPoints',
  keysplines: 'keySplines', keytimes: 'keyTimes', lengthadjust: 'lengthAdjust',
  limitingconeangle: 'limitingConeAngle', markerend: 'markerEnd',
  markerheight: 'markerHeight', markermid: 'markerMid', markerstart: 'markerStart',
  markerunits: 'markerUnits', markerwidth: 'markerWidth',
  maskcontentunits: 'maskContentUnits', maskunits: 'maskUnits',
  numoctaves: 'numOctaves', pathlength: 'pathLength',
  patterncontentunits: 'patternContentUnits', patterntransform: 'patternTransform',
  patternunits: 'patternUnits', pointsatx: 'pointsAtX', pointsaty: 'pointsAtY',
  pointsatz: 'pointsAtZ', preservealpha: 'preserveAlpha',
  preserveaspectratio: 'preserveAspectRatio', primitiveunits: 'primitiveUnits',
  refx: 'refX', refy: 'refY', repeatcount: 'repeatCount', repeatdur: 'repeatDur',
  requiredextensions: 'requiredExtensions', requiredfeatures: 'requiredFeatures',
  specularconstant: 'specularConstant', specularexponent: 'specularExponent',
  spreadmethod: 'spreadMethod', startoffset: 'startOffset',
  stddeviation: 'stdDeviation', stitchtiles: 'stitchTiles', stopcolor: 'stopColor',
  stopopacity: 'stopOpacity', surfacescale: 'surfaceScale',
  systemlanguage: 'systemLanguage', tablevalues: 'tableValues',
  targetx: 'targetX', targety: 'targetY', textlength: 'textLength',
  viewbox: 'viewBox', viewtarget: 'viewTarget', xchannelselector: 'xChannelSelector',
  ychannelselector: 'yChannelSelector', zoomandpan: 'zoomAndPan',
};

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
  const lowerTag = element.tagName.toLowerCase();
  const tagName = SVG_ELEMENT_CASE[lowerTag] || lowerTag;
  const nextPreserveWhitespace = preserveWhitespace || tagName === 'pre' || tagName === 'textarea';
  const attributes: string[] = [];

  for (const attribute of Array.from(element.attributes)) {
    const originalName = attribute.name.toLowerCase();
    let name = ATTRIBUTE_NAME_MAP[originalName] || SVG_ATTRIBUTE_CASE[originalName] || originalName;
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
