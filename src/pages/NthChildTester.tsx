import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseNth, nthMatchesIn, explainNth } from "@/lib/nthChildCore";

const NthChildTester: React.FC = () => {
  const [expr, setExpr] = useState("2n+1");
  const [count, setCount] = useState(12);

  const result = useMemo(() => {
    try {
      const parsed = parseNth(expr);
      return {
        error: null as string | null,
        matches: nthMatchesIn(parsed, count),
        explanation: explainNth(parsed),
      };
    } catch (e) {
      return { error: (e as Error).message, matches: [] as number[], explanation: null as string | null };
    }
  }, [expr, count]);

  const relatedTools = webTools.filter((t) =>
    ["specificity-calculator", "css-unit-converter", "flexbox-playground"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="nth-child-tester" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">:nth-child Tester</h1>
        <p className="mb-6 text-muted-foreground">
          Understand CSS <code>:nth-child()</code> selectors visually. Enter an expression like{" "}
          <code>2n+1</code>, <code>odd</code>, <code>-n+3</code>, or a plain integer.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label htmlFor="nth-expr" className="mb-1 block text-sm font-medium">Expression</label>
                <input
                  id="nth-expr"
                  value={expr}
                  onChange={(e) => setExpr(e.target.value)}
                  className="w-40 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <div>
                <label htmlFor="nth-count" className="mb-1 block text-sm font-medium">Children to show</label>
                <input
                  id="nth-count"
                  type="number" min={1} max={60}
                  value={count}
                  onChange={(e) => setCount(Math.max(1, Math.min(60, parseInt(e.target.value) || 1)))}
                  className="w-24 rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}
            {result.explanation && (
              <p className="mt-3 text-sm text-muted-foreground">{result.explanation}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-2" data-testid="nth-grid">
              {Array.from({ length: count }, (_, i) => {
                const idx = i + 1;
                const hit = !result.error && result.matches.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`flex h-12 w-12 items-center justify-center rounded-md border text-sm font-medium transition-colors ${
                      hit
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/40 text-muted-foreground"
                    }`}
                    aria-label={`child ${idx}${hit ? " — selected" : ""}`}
                  >
                    {idx}
                  </div>
                );
              })}
            </div>

            {!result.error && (
              <p className="mt-4 text-sm">
                <strong>{result.matches.length}</strong> of {count} children selected
                {result.matches.length > 0 && <> ({result.matches.join(", ")})</>}
              </p>
            )}

            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">Try these:</p>
              <div className="flex flex-wrap gap-2">
                {["odd", "even", "3n", "2n+1", "-n+3", "n+4", "4n-1", "3"].map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setExpr(ex)}
                    className="rounded-md border px-2.5 py-1 font-mono text-xs hover:bg-muted"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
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

export default NthChildTester;
