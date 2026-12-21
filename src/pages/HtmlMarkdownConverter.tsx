import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { markdownToHtml, htmlToMarkdown } from "@/lib/htmlMarkdownCore";

const MD_SAMPLE = "# Document\n\nA paragraph with **bold**, *emphasis*, and a [link](https://dev.dev).\n\n| col | val |\n|-----|-----|\n| a   | 1   |\n";
const HTML_SAMPLE = "<h1>Document</h1>\n<p>A paragraph with <strong>bold</strong> and <a href=\"https://dev.dev\">a link</a>.</p>\n<ul><li>one</li><li>two</li></ul>\n";

const HtmlMarkdownConverter: React.FC = () => {
  const [mode, setMode] = useState<"md-to-html" | "html-to-md">("md-to-html");
  const [input, setInput] = useState(MD_SAMPLE);

  const result = useMemo(() => {
    try {
      if (mode === "md-to-html") {
        return { output: markdownToHtml(input), notes: [] as string[], error: null as string | null };
      }
      const r = htmlToMarkdown(input);
      return { output: r.markdown, notes: r.notes, error: null as string | null };
    } catch (e) {
      return { output: "", notes: [] as string[], error: (e as Error).message };
    }
  }, [input, mode]);

  const relatedTools = webTools.filter((t) =>
    ["markdown-preview", "markdown-table-formatter", "html-entity-encoder"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="html-markdown-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">HTML ↔ Markdown Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert both directions with the battle-tested marked and turndown libraries (GFM tables included).
          Honest limits: Markdown has no representation for HTML attributes or scripts — dropped content is
          reported, never silently swallowed. Markdown output passes raw HTML through unchanged.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion direction">
              {([
                ["md-to-html", "Markdown → HTML"],
                ["html-to-md", "HTML → Markdown"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value);
                    setInput(value === "md-to-html" ? MD_SAMPLE : HTML_SAMPLE);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-sm ${
                    mode === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="hm-input" className="mb-1 block text-sm font-medium">
              {mode === "md-to-html" ? "Markdown input" : "HTML input"}
            </label>
            <textarea
              id="hm-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}
            {result.notes.map((n, i) => (
              <p key={i} role="status" className="mt-2 text-sm text-amber-600 dark:text-amber-400">{n}</p>
            ))}

            <label htmlFor="hm-output" className="mb-1 mt-4 block text-sm font-medium">
              {mode === "md-to-html" ? "HTML output" : "Markdown output"}
            </label>
            <textarea
              id="hm-output"
              value={result.output}
              readOnly
              rows={8}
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

export default HtmlMarkdownConverter;
