import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { escapeString, unescapeString, escapeRegex, toStringLiteral } from "@/lib/stringEscapeCore";

const StringEscapeTool: React.FC = () => {
  const [input, setInput] = useState('He said "line one"\nline two — café 😀');
  const [mode, setMode] = useState<"escape" | "unescape" | "regex" | "literal">("escape");
  const [quote, setQuote] = useState<'"' | "'" | "`">('"');
  const [unicode, setUnicode] = useState(false);

  const result = useMemo(() => {
    try {
      switch (mode) {
        case "escape": return { output: escapeString(input, quote, unicode), error: null as string | null };
        case "unescape": return { output: unescapeString(input), error: null as string | null };
        case "regex": return { output: escapeRegex(input), error: null as string | null };
        case "literal": return { output: toStringLiteral(input, quote, unicode), error: null as string | null };
      }
    } catch (e) {
      return { output: "", error: (e as Error).message };
    }
  }, [input, mode, quote, unicode]);

  const relatedTools = webTools.filter((t) =>
    ["html-entity-encoder", "url-encoder-decoder", "regex-tester"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="string-escape-unescape" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">String Escape / Unescape</h1>
        <p className="mb-6 text-muted-foreground">
          Escape text for embedding in JS/JSON string literals or regex patterns — and reverse it.
          Malformed escape sequences are rejected with explanations, never guessed. Round-trips are lossless.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion mode">
              {([
                ["escape", "Escape string"],
                ["unescape", "Unescape string"],
                ["literal", "Full string literal"],
                ["regex", "Escape for regex"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                  className={`rounded-md border px-3 py-1.5 text-sm ${
                    mode === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {(mode === "escape" || mode === "literal") && (
              <div className="mb-4 flex flex-wrap items-center gap-4">
                <div role="group" aria-label="Quote style" className="flex items-center gap-2 text-sm">
                  Quote:
                  {(['"', "'", "`"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      aria-pressed={quote === q}
                      onClick={() => setQuote(q)}
                      className={`rounded border px-2 py-0.5 font-mono text-sm ${quote === q ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={unicode} onChange={(e) => setUnicode(e.target.checked)} className="h-4 w-4" />
                  Escape non-ASCII as \u…
                </label>
              </div>
            )}

            <label htmlFor="escape-input" className="mb-1 block text-sm font-medium">Input</label>
            <textarea
              id="escape-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={5}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}

            <label htmlFor="escape-output" className="mb-1 mt-4 block text-sm font-medium">Output</label>
            <textarea
              id="escape-output"
              value={result.output}
              readOnly
              rows={5}
              className="w-full rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(result.output)}
              disabled={!result.output}
              className="mt-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
            >
              Copy output
            </button>
          </CardContent>
        </Card>

        <h2 className="sr-only">Related tools</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {relatedTools.map((tool) => (
            <WebToolCard key={tool.id} {...tool} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default StringEscapeTool;
