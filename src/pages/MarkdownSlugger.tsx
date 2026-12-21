import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { slugifyMarkdownHeadings } from "@/lib/sluggerCore";

const EXAMPLE = `# Getting Started
## Installation
## Usage
### Advanced Usage
## Installation
# What's new: v2.0!`;

const MarkdownSlugger: React.FC = () => {
  const [input, setInput] = useState(EXAMPLE);
  const result = useMemo(() => slugifyMarkdownHeadings(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["markdown-preview", "markdown-table-formatter", "slug-generator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="markdown-slugger" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">GitHub Heading Slugger</h1>
        <p className="mb-6 text-muted-foreground">
          Generate the exact anchor links GitHub creates for markdown headings —
          including the deduplication counters repeated headings get. Uses github-slugger,
          the library extracted from GitHub's own pipeline.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="slugger-input" className="mb-1 block text-sm font-medium">Markdown</label>
            <textarea
              id="slugger-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.entries && (
              <div className="mt-4" data-testid="slugger-output">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-1.5 pr-3 font-medium">Heading</th>
                      <th className="py-1.5 font-medium">Anchor slug</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.entries.map((e, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-1.5 pr-3">{e.heading}</td>
                        <td className="py-1.5 font-mono text-xs">
                          <a href={`#${e.slug}`} className="text-primary underline-offset-2 hover:underline">#{e.slug}</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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

export default MarkdownSlugger;
