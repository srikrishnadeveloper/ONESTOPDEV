// Pure case-conversion cores extracted from TextCaseConverter.
//
// toReverseText deliberately uses Array.from (codepoint iteration), not
// split('') — the naive version reverses UTF-16 code units, which scrambles
// every astral character (emoji, many scripts) into invalid lone surrogates.

export const toUpperCaseText = (text: string): string => text.toUpperCase();
export const toLowerCaseText = (text: string): string => text.toLowerCase();

export const toTitleCase = (text: string): string =>
  text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const toSentenceCase = (text: string): string =>
  text
    .toLowerCase()
    // Sentence boundaries require whitespace after the terminal punctuation:
    // the naive \s* (zero-or-more) also matches the dot inside "example.com"
    // and capitalizes it to "example.Com" — corrupted output on the exact
    // kind of text developers paste.
    .replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());

export const toAlternatingCase = (text: string): string =>
  // Array.from, not split('') — the naive version counts UTF-16 code units,
  // so every astral character (emoji, many scripts) counts double and the
  // alternation flips phase for the rest of the string.
  Array.from(text)
    .map((char, index) => index % 2 === 0 ? char.toLowerCase() : char.toUpperCase())
    .join('');

export const toCamelCase = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[A-Z]/, c => c.toLowerCase());

export const toPascalCase = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[a-z]/, c => c.toUpperCase());

export const toSnakeCase = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_]/g, '');

export const toKebabCase = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '');

export const toReverseText = (text: string): string =>
  Array.from(text).reverse().join('');
