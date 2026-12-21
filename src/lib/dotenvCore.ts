// .env file parser — behavior matched against the reference dotenv library
// (v17) as the oracle: its LINE regex and unescaping semantics are reproduced
// here because the library's node built-in imports make it unbundlable for
// the browser. Oracle-pinned: bare keys dropped, colon syntax, backtick
// quotes, multiline double quotes, unterminated quotes kept literally.
// Diagnostics (line numbers, duplicate detection) are this tool's value-add
// beyond the reference.

// reference dotenv LINE regex (MIT, motdotla/dotenv) — matches across the whole
// input including multiline quoted values
const LINE = /(?:^|^)\s*(?:export\s+)?([\w.-]+)(?:\s*=\s*?|:\s+?)(\s*'(?:\\'|[^'])*'|\s*"(?:\\"|[^"])*"|\s*`(?:\\`|[^`])*`|[^#\r\n]+)?\s*(?:#.*)?(?:$|$)/mg;

export interface EnvEntry {
  key: string;
  value: string;
  line: number;
  quoted?: "single" | "double" | "backtick" | "none";
  issue?: string;
}

export interface DotenvParse {
  entries: EnvEntry[];
  errors: { line: number; text: string; issue: string }[];
  duplicateKeys: string[];
  droppedBareKeys: string[];
}

export function parseDotenv(input: string): DotenvParse {
  const entries: EnvEntry[] = [];
  const errors: DotenvParse["errors"] = [];
  const duplicates = new Set<string>();
  const droppedBareKeys: string[] = [];
  const seen = new Map<string, number>();

  const src = input.toString().replace(/\r\n?/mg, "\n");

  // per-line analysis for diagnostics; reference semantics for values
  const lineStarts: number[] = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === "\n") lineStarts.push(i + 1);
  const lineOf = (pos: number) => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= pos) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };

  // detect bare keys / invalid lines the reference drops — diagnostic value-add
  src.split("\n").forEach((rawLine, idx) => {
    const t = rawLine.trim();
    if (!t || t.startsWith("#")) return;
    if (!LINE.test("") ) { /* reset internal state no-op */ }
    LINE.lastIndex = 0;
    if (!/^[A-Za-z_][\w.-]*(\s*=|\s*:)/.test(t) && !t.startsWith("export ")) {
      if (/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(t)) {
        droppedBareKeys.push(t);
      } else if (!/[\w.-]+\s*[:=]/.test(t)) {
        errors.push({ line: idx + 1, text: rawLine, issue: "Not a valid assignment — the reference dotenv library silently drops this line" });
      }
    }
  });

  LINE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = LINE.exec(src)) != null) {
    const key = match[1];
    // Match the reference exactly: trim whitespace outside the value before
    // quote detection, then strip matching quotes without trimming whitespace
    // that belongs inside them.
    let value = (match[2] || "").trim();
    let quoted: EnvEntry["quoted"] = "none";
    if (value.length > 0) {
      const firstChar = value[0];
      const lastChar = value[value.length - 1];
      if (firstChar === '"' && lastChar === '"') {
        quoted = "double";
        value = value.slice(1, -1).replace(/\\n/g, "\n").replace(/\\r/g, "\r");
      } else if (firstChar === "'" && lastChar === "'") {
        quoted = "single";
        value = value.slice(1, -1);
      } else if (firstChar === "`" && lastChar === "`") {
        quoted = "backtick";
        value = value.slice(1, -1);
      }
    }
    const line = lineOf(match.index + match[0].indexOf(key));
    if (seen.has(key)) {
      duplicates.add(key);
      entries.push({ key, value, line, quoted, issue: `Duplicate — first defined line ${seen.get(key)}; last one wins in real dotenv` });
    } else {
      seen.set(key, line);
      entries.push({ key, value, line, quoted });
    }
  }

  return { entries, errors, duplicateKeys: [...duplicates], droppedBareKeys };
}
