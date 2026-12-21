import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { applyLineOp, type LineOp } from "@/lib/lineToolsCore";

const OPS: { op: LineOp; label: string }[] = [
  { op: "sort-asc", label: "Sort A→Z" },
  { op: "sort-desc", label: "Sort Z→A" },
  { op: "dedupe", label: "Remove duplicates" },
  { op: "dedupe-case", label: "Dedupe case-insensitive" },
  { op: "reverse", label: "Reverse order" },
  { op: "shuffle", label: "Shuffle" },
  { op: "trim", label: "Trim whitespace" },
  { op: "remove-empty", label: "Remove empty lines" },
];

const LineTools: React.FC = () => {
  const [input, setInput] = useState("banana\napple\ncherry\napple");
  const [op, setOp] = useState<LineOp>("sort-asc");
  const [copied, setCopied] = useState(false);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 31));

  const result = useMemo(() => applyLineOp(input, op, seed), [input, op, seed]);

  const relatedTools = webTools.filter((t) =>
    ["text-case-converter", "text-statistics", "diff-checker"].includes(t.slug)
  );

  const copy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="line-tools" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Line Tools — Sort, Dedupe, Shuffle</h1>
        <p className="mb-6 text-muted-foreground">
          Line-by-line text operations with correct CRLF handling and honest counts.
          Each shuffle is a fresh random seed — deterministic per seed, so results are reproducible if you note the arrangement.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="lines-input" className="mb-1 block text-sm font-medium">Input lines</label>
            <textarea
              id="lines-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={7}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Operation">
              {OPS.map(({ op: o, label }) => (
                <button key={o} type="button"
                  onClick={() => { setOp(o); if (o === "shuffle") setSeed(Math.floor(Math.random() * 2 ** 31)); }}
                  aria-pressed={op === o}
                  className={`rounded-md border px-2.5 py-1 text-xs hover:bg-muted ${op === o ? "bg-muted font-semibold" : ""}`}>
                  {label}
                </button>
              ))}
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.output !== undefined && !result.error && (
              <div className="mt-4" data-testid="lines-output">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {result.beforeCount} → {result.afterCount} lines
                  </p>
                  <div className="flex gap-2">
                    {op === "shuffle" && (
                      <button type="button" onClick={() => setSeed(Math.floor(Math.random() * 2 ** 31))}
                        className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                        Re-shuffle
                      </button>
                    )}
                    <button type="button" onClick={copy}
                      className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
                <pre className="mt-2 max-h-72 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs whitespace-pre">{result.output}</pre>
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

export default LineTools;
