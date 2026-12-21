import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeSelector, formatSpecificity } from "@/lib/specificityCore";

const SpecificityCalculator: React.FC = () => {
  const [input, setInput] = useState("ul ol li.red");

  const lines = useMemo(() => {
    return input.split("\n").filter((l) => l.trim() !== "").map((l) => analyzeSelector(l));
  }, [input]);

  const relatedTools = webTools.filter((t) =>
    ["css-formatter", "css-positioning-tool", "html-validator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="specificity-calculator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">CSS Specificity Calculator</h1>
        <p className="mb-6 text-muted-foreground">
          Compute (a,b,c) specificity per the Selectors Level 4 spec — one selector per line.
          Handles the exactness rules that trip up mental math: <code>:where()</code> contributes
          zero, <code>:is()/:not()/:has()</code> contribute their most specific argument, and
          legacy single-colon pseudo-elements count as elements.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="spec-input" className="mb-1 block text-sm font-medium">
              Selectors — one per line
            </label>
            <textarea
              id="spec-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />

            <div className="mt-4 space-y-4">
              {lines.map((r, idx) => (
                <div key={idx} className="rounded-md border px-3 py-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <code className="text-sm">{r.selector}</code>
                    {r.error ? (
                      <span role="alert" className="text-sm text-destructive">{r.error}</span>
                    ) : (
                      <span className="font-mono text-lg font-semibold">{formatSpecificity(r.specificity)}</span>
                    )}
                  </div>
                  {!r.error && r.parts.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {r.parts.map((p, pi) => (
                        <span
                          key={pi}
                          className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                            p.kind === 'id' ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                            : p.kind === 'class' || p.kind === 'attribute' || p.kind === 'pseudo-class' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : p.kind === 'type' || p.kind === 'pseudo-element' ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                            : 'bg-muted text-muted-foreground'
                          }`}
                          title={p.contribution}
                        >
                          {p.token} <span className="opacity-70">{p.contribution}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Related tools</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <WebToolCard key={tool.id} {...tool} />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default SpecificityCalculator;
