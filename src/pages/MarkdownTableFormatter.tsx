import React, { useState, useMemo } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { AlignLeft, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { formatMarkdownTable } from "@/lib/markdownTableCore";

const PLACEHOLDER = `| name | age | city |
| --- | ---: | --- |
| ada lovelace | 36 | london |
| alan turing | 41 | london |`;

const MarkdownTableFormatter: React.FC = () => {
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => (input.trim() ? formatMarkdownTable(input) : null), [input]);

  const copy = async () => {
    if (!result || 'error' in result) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — output remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["markdown-preview", "text-diff", "json-formatter"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="markdown-table-formatter" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <AlignLeft className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Markdown Table Formatter</h1>
            <p className="text-sm text-muted-foreground">
              Align GFM pipe tables into clean uniform columns — alignment markers preserved, escaped pipes honored.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Label htmlFor="mdtable-input" className="mb-2 block text-sm font-medium">Markdown table</Label>
            <textarea
              id="mdtable-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              spellCheck={false}
              placeholder={PLACEHOLDER}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />

            {result && 'error' in result && (
              <p role="alert" className="mt-3 text-sm text-destructive">{result.error}</p>
            )}

            {result && 'output' in result && (
              <div className="mt-4">
                <div className="mb-2 flex items-center">
                  <span className="text-sm font-medium">Formatted</span>
                  <button
                    type="button"
                    onClick={copy}
                    aria-label="Copy formatted table"
                    className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "copied" : "copy"}
                  </button>
                </div>
                <pre className="max-h-72 overflow-auto rounded-md border bg-muted/40 px-3 py-2 font-mono text-xs" role="region" aria-label="Formatted output" tabIndex={0}>{result.output}</pre>
              </div>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="mdtable-related">
          <h2 id="mdtable-related" className="mb-3 text-lg font-semibold">Related tools</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <WebToolCard key={tool.id} name={tool.name} description={tool.description} tags={tool.tags} slug={tool.slug} icon={tool.icon} url={tool.url} />
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
};

export default MarkdownTableFormatter;
