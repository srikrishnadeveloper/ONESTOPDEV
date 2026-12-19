// Pure JSON formatting core extracted from JsonFormatter — the line-number
// error enrichment is the tool's differentiating behavior.
//
// Engine reality (2024+): V8 no longer emits "at position N" in JSON.parse
// errors, so the original implementation's line enrichment silently died in
// every Chromium browser. Rather than guess positions out of engine-specific
// message snippets (imprecise — wrong line numbers are worse than none), this
// core carries a minimal exact JSON scanner that finds the first syntax error
// position independently of any engine. JSON's grammar is small enough that a
// correct scanner is short, and it is pinned by exactness tests.

export interface JsonFormatResult {
  formatted: string;
  error: string | null;
}

// Returns the offset of the first syntax error, or -1 when the input is
// grammatically valid JSON. Not a validator for semantics — JSON.parse still
// decides validity — but for any input JSON.parse rejects, this scanner finds
// the same first-error position because both implement the same grammar.
export function locateJsonErrorOffset(src: string): number {
  let i = 0;
  const n = src.length;

  const skipWs = () => {
    while (i < n && (src[i] === ' ' || src[i] === '\t' || src[i] === '\n' || src[i] === '\r')) i++;
  };

  const scanString = (): boolean => {
    // src[i] === '"'
    i++;
    while (i < n) {
      const c = src[i];
      if (c === '\\') {
        // JSON permits exactly "\/bfnrt and \uXXXX — anything else is a
        // syntax error at the backslash, and the scanner must agree with
        // JSON.parse or the line enrichment lies.
        const esc = src[i + 1];
        if (esc === 'u') {
          const hex = src.substring(i + 2, i + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) return false;
          i += 6;
        } else if ('"\\/bfnrt'.includes(esc)) {
          i += 2;
        } else {
          return false;
        }
        continue;
      }
      if (c === '"') {
        i++;
        return true;
      }
      // Unescaped control characters (U+0000–U+001F) are invalid inside JSON
      // strings — JSON.parse rejects them, so the scanner must too, or the
      // line enrichment silently dies for exactly this input class. The error
      // position is the control character itself.
      if (c < '\x20') return false;
      i++;
    }
    return false; // unterminated string — error at end
  };

  const scanNumber = (): boolean => {
    const start = i;
    if (src[i] === '-') i++;
    if (i >= n || !/[0-9]/.test(src[i])) { i = start; return false; }
    if (src[i] === '0') {
      i++;
    } else {
      while (i < n && /[0-9]/.test(src[i])) i++;
    }
    if (src[i] === '.') {
      i++;
      if (i >= n || !/[0-9]/.test(src[i])) return false;
      while (i < n && /[0-9]/.test(src[i])) i++;
    }
    if (src[i] === 'e' || src[i] === 'E') {
      i++;
      if (src[i] === '+' || src[i] === '-') i++;
      if (i >= n || !/[0-9]/.test(src[i])) return false;
      while (i < n && /[0-9]/.test(src[i])) i++;
    }
    return true;
  };

  const scanLiteral = (lit: string): boolean => {
    if (src.startsWith(lit, i)) {
      i += lit.length;
      return true;
    }
    return false;
  };

  // recursive-descent value scanner; returns false with i at the error offset
  const scanValue = (depth: number): boolean => {
    if (depth > 500) return false; // pathological nesting — report, don't crash
    skipWs();
    if (i >= n) return false;
    const c = src[i];
    if (c === '"') return scanString();
    if (c === '{') {
      i++;
      skipWs();
      if (src[i] === '}') { i++; return true; }
      for (;;) {
        skipWs();
        if (src[i] !== '"') return false;
        if (!scanString()) return false;
        skipWs();
        if (src[i] !== ':') return false;
        i++;
        if (!scanValue(depth + 1)) return false;
        skipWs();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === '}') { i++; return true; }
        return false;
      }
    }
    if (c === '[') {
      i++;
      skipWs();
      if (src[i] === ']') { i++; return true; }
      for (;;) {
        if (!scanValue(depth + 1)) return false;
        skipWs();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === ']') { i++; return true; }
        return false;
      }
    }
    if (c === 't') return scanLiteral('true');
    if (c === 'f') return scanLiteral('false');
    if (c === 'n') return scanLiteral('null');
    return scanNumber();
  };

  skipWs();
  if (!scanValue(0)) return i;
  skipWs();
  if (i < n) return i; // trailing garbage
  return -1;
}

function lineAtPosition(json: string, position: number): number {
  return json.substring(0, position).split('\n').length;
}

export function formatJson(json: string): JsonFormatResult {
  try {
    if (!json.trim()) {
      return { formatted: "", error: null };
    }

    const parsedJson = JSON.parse(json);
    const beautified = JSON.stringify(parsedJson, null, 2);

    return { formatted: beautified, error: null };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    const offset = locateJsonErrorOffset(json);

    const errorWithLine = offset >= 0
      ? `Invalid JSON: ${errorMessage} (around line ${lineAtPosition(json, offset)})`
      : "Invalid JSON: " + errorMessage;

    return { formatted: "", error: errorWithLine };
  }
}
