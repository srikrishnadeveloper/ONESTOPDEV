import React, { useState, useMemo } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { FileDiff, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { diffLines, collapseUnchanged, type DiffLine } from "@/lib/diffCore";

const TextDiffTool: React.FC = () => {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [copied, setCopied] = useState(false);

  const diff = useMemo(() => diffLines(left, right), [left, right]);
  const collapsed = useMemo(
    () => ("error" in diff ? null : collapseUnchanged(diff.lines, 3)),
    [diff],
  );

  const copyPatch = async () => {
    if ("error" in diff) return;
    const patch = diff.lines
      .map((l) => `${l.type === "added" ? "+" : l.type === "removed" ? "-" : " "} ${l.text}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(patch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — output remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["json-formatter", "markdown-preview", "regex-tester"].includes(t.slug));

  const lineClass = (l: DiffLine) =>
    l.type === "added"
      ? "bg-green-500/10 text-green-700 dark:text-green-400"
      : l.type === "removed"
        ? "bg-red-500/10 text-red-700 dark:text-red-400"
        : "text-muted-foreground";

  const sign = (l: DiffLine) => (l.type === "added" ? "+" : l.type === "removed" ? "−" : " ");

  return (
    <MainLayout>
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <ToolNavigation currentToolSlug="text-diff" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <FileDiff className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Text Diff</h1>
            <p className="text-sm text-muted-foreground">
              Line-by-line comparison with an exact LCS edit script — entirely client-side.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="diff-left" className="mb-2 block text-sm font-medium">Original</Label>
                <textarea
                  id="diff-left"
                  value={left}
                  onChange={(e) => setLeft(e.target.value)}
                  rows={8}
                  spellCheck={false}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="paste the original text…"
                />
              </div>
              <div>
                <Label htmlFor="diff-right" className="mb-2 block text-sm font-medium">Changed</Label>
                <textarea
                  id="diff-right"
                  value={right}
                  onChange={(e) => setRight(e.target.value)}
                  rows={8}
                  spellCheck={false}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="paste the changed text…"
                />
              </div>
            </div>

            {"error" in diff ? (
              <p role="alert" className="mt-4 text-sm text-destructive">{diff.error}</p>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
                  <span className="text-green-700 dark:text-green-400">+{diff.addedCount} added</span>
                  <span className="text-red-700 dark:text-red-400">−{diff.removedCount} removed</span>
                  <span className="text-muted-foreground">{diff.unchangedCount} unchanged</span>
                  <button
                    type="button"
                    onClick={copyPatch}
                    aria-label="Copy diff as patch text"
                    className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "copied" : "copy patch"}
                  </button>
                </div>

                {diff.lines.length > 0 ? (
                  <div className="mt-3 max-h-96 overflow-auto rounded-md border bg-muted/30 font-mono text-xs" role="region" aria-label="Diff output" tabIndex={0}>
                    <table className="w-full border-collapse">
                      <tbody>
                        {collapsed?.map((entry, idx) =>
                          entry.type === "collapsed" ? (
                            <tr key={`c${idx}`}>
                              <td colSpan={3} className="px-3 py-1 text-center text-muted-foreground/70 select-none">
                                ⋮ {entry.count} unchanged lines ⋮
                              </td>
                            </tr>
                          ) : (
                            <tr key={idx} className={lineClass(entry)}>
                              <td className="w-14 select-none border-r border-border/40 px-2 py-0.5 text-right text-muted-foreground/60">
                                {entry.leftNumber ?? ""}
                              </td>
                              <td className="w-14 select-none border-r border-border/40 px-2 py-0.5 text-right text-muted-foreground/60">
                                {entry.rightNumber ?? ""}
                              </td>
                              <td className="whitespace-pre-wrap break-all px-3 py-0.5">
                                <span className="select-none">{sign(entry)} </span>
                                {entry.text}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  left === "" && right === "" ? null : (
                    <p className="mt-4 text-sm text-muted-foreground">No differences — the inputs are identical.</p>
                  )
                )}
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="diff-related">
          <h2 id="diff-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default TextDiffTool;
