import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { generateToc } from "@/lib/tocCore";

const SAMPLE = `# Project Title
## Getting Started
### Prerequisites
### Installation
## Usage
## Contributing
## License
`;

const MarkdownTocGenerator: React.FC = () => {
  const [markdown, setMarkdown] = useState(SAMPLE);
  const [maxDepth, setMaxDepth] = useState(6);
  const [ordered, setOrdered] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => generateToc(markdown, { maxDepth, ordered }), [markdown, maxDepth, ordered]);

  const relatedTools = webTools.filter((t) =>
    ["markdown-slugger", "markdown-table-formatter", "markdown-preview"].includes(t.slug)
  );

  const copy = async () => {
    if (!result.toc) return;
    await navigator.clipboard.writeText(result.toc);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="markdown-toc-generator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Markdown Table of Contents Generator</h1>
        <p className="mb-6 text-muted-foreground">
          Generate a nested, linked table of contents from markdown headings. Anchor slugs are computed
          with GitHub's own slugger — including duplicate-heading counters — so links match the anchors
          GitHub renders. Headings inside fenced code blocks are correctly ignored.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="toc-input" className="mb-1 block text-sm font-medium">Markdown</label>
            <textarea
              id="toc-input"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              rows={10}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div>
                <label htmlFor="toc-depth" className="mb-1 block text-sm font-medium">Max depth</label>
                <select
                  id="toc-depth"
                  value={maxDepth}
                  onChange={(e) => setMaxDepth(Number(e.target.value))}
                  className="rounded-md border bg-transparent text-foreground px-2 py-1.5 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>h1–h{d}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  id="toc-ordered"
                  type="checkbox"
                  checked={ordered}
                  onChange={(e) => setOrdered(e.target.checked)}
                  className="h-4 w-4"
                />
                <label htmlFor="toc-ordered" className="text-sm">Ordered list style</label>
              </div>
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.toc && (
              <div className="mt-4" data-testid="toc-output">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{result.count} headings</p>
                  <button type="button" onClick={copy}
                    className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-md border bg-muted/40 p-3 font-mono text-xs whitespace-pre">{result.toc}</pre>
              </div>
            )}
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

export default MarkdownTocGenerator;
