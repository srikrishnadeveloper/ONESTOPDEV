// Line operations — deterministic text transforms. The one correctness trap
// in this category is Unicode-aware splitting: splitting on "\n" alone leaves
// stray \r from CRLF input, which then sticks to line content after sorting.
// Line breaks are normalized honestly before transforming.

export type LineOp = "sort-asc" | "sort-desc" | "dedupe" | "dedupe-case" | "reverse" | "shuffle" | "trim" | "remove-empty";

export interface LineResult {
  output?: string;
  beforeCount?: number;
  afterCount?: number;
  error?: string;
}

export function splitLines(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  // Text-file semantics: a trailing newline TERMINATES the last line rather
  // than starting a phantom empty one. Without this, sorting input that ends
  // with a newline (the common paste case) emits a spurious blank first line
  // that did not exist in the input.
  return normalized.endsWith("\n") ? normalized.slice(0, -1).split("\n") : normalized.split("\n");
}

// Shuffle is seeded (xorshift32): the caller owns randomness by generating a
// fresh seed per re-roll — deterministic and testable inside.
export function applyLineOp(text: string, op: LineOp, seed?: number): LineResult {
  if (!text.trim()) return { error: "Paste some lines first" };
  const lines = splitLines(text);
  const before = lines.length;
  let out: string[];
  switch (op) {
    case "sort-asc":
      out = [...lines].sort((a, b) => a.localeCompare(b));
      break;
    case "sort-desc":
      out = [...lines].sort((a, b) => b.localeCompare(a));
      break;
    case "dedupe":
      out = [...new Set(lines)];
      break;
    case "dedupe-case": {
      const seen = new Set<string>();
      out = lines.filter((l) => {
        const k = l.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      break;
    }
    case "reverse":
      out = [...lines].reverse();
      break;
    case "shuffle": {
      out = [...lines];
      // Fisher–Yates driven by a seeded xorshift — deterministic per seed so a
      // re-roll is an explicit new seed, not hidden impurity in a render pass.
      let state = (seed ?? 1) >>> 0 || 1;
      const next = () => {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return (state >>> 0) / 4294967296;
      };
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      break;
    }
    case "trim":
      out = lines.map((l) => l.trim());
      break;
    case "remove-empty":
      out = lines.filter((l) => l.trim() !== "");
      break;
  }
  return { output: out.join("\n"), beforeCount: before, afterCount: out.length };
}
