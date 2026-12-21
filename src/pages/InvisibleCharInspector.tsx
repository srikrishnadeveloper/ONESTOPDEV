import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { scanInvisible, visualizeInvisible, stripInvisible } from "@/lib/invisibleCharsCore";
import { Copy, Check } from "lucide-react";

const SAMPLE = "Token: abc123\u200b\u200b\nPaste me — looks fine\u00a0but isn't";

const InvisibleCharInspector: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const hits = useMemo(() => scanInvisible(input), [input]);
  const visualized = useMemo(() => visualizeInvisible(input), [input]);
  const stripped = useMemo(() => stripInvisible(input), [input]);

  const copyStripped = async () => {
    try {
      await navigator.clipboard.writeText(stripped);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const relatedTools = webTools.filter((t) =>
    ["text-diff", "text-case-converter", "json-formatter"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="invisible-char-inspector" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Invisible Character Inspector</h1>
        <p className="mb-6 text-muted-foreground">
          Zero-width spaces, non-breaking spaces and control characters survive copy-paste
          and silently break comparisons, tokens and parsers. Paste text to see exactly
          what hides inside.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="ici-input" className="mb-1 block text-sm font-medium">
              Text to inspect
            </label>
            <textarea
              id="ici-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={5}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />

            <div className="mt-4 flex items-center gap-3 text-sm">
              {input && hits.length === 0 ? (
                <p role="status" className="text-green-600 dark:text-green-400">
                  clean — no invisible characters found
                </p>
              ) : (
                <p role="status" className="text-amber-600 dark:text-amber-400">
                  {hits.reduce((n, h) => n + h.count, 0)} invisible character{hits.reduce((n, h) => n + h.count, 0) !== 1 ? "s" : ""} found
                </p>
              )}
            </div>

            {hits.length > 0 && (
              <>
                <div className="mt-4 overflow-x-auto rounded-md border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50 text-left">
                        <th className="px-3 py-2 font-medium">code point</th>
                        <th className="px-3 py-2 font-medium">name</th>
                        <th className="px-3 py-2 font-medium">count</th>
                        <th className="px-3 py-2 font-medium">first positions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {hits.map((h) => (
                        <tr key={h.codePoint} className="border-b last:border-0">
                          <td className="px-3 py-2 font-mono">U+{h.codePoint.toString(16).toUpperCase().padStart(4, "0")}</td>
                          <td className="px-3 py-2">{h.name}</td>
                          <td className="px-3 py-2">{h.count}</td>
                          <td className="px-3 py-2 font-mono text-xs">
                            {h.positions.slice(0, 8).join(", ")}
                            {h.count > 8 ? ", …" : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h2 className="mb-2 mt-6 text-sm font-medium">Visualized — invisible chars shown as markers</h2>
                <pre className="whitespace-pre-wrap rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{visualized}</pre>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={copyStripped}
                    aria-label="Copy text with invisible characters removed"
                    className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "copied" : "copy cleaned text"}
                  </button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="ici-related" className="mt-8">
          <h2 id="ici-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default InvisibleCharInspector;
