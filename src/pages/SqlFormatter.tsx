import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { formatSql, DIALECTS, type DialectId } from "@/lib/sqlFormatCore";

const SAMPLE = "select id, name, email from users where active = true and created_at > '2024-01-01' order by name asc limit 50";

const SqlFormatter: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const [dialect, setDialect] = useState<DialectId>("sql");
  const result = useMemo(() => formatSql(input, dialect), [input, dialect]);
  const [copied, setCopied] = useState(false);

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "css-formatter", "yaml-json-converter"].includes(t.slug)
  );

  const copy = async () => {
    if (!result.formatted) return;
    await navigator.clipboard.writeText(result.formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="sql-formatter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">SQL Formatter</h1>
        <p className="mb-6 text-muted-foreground">
          Beautify SQL with the sql-formatter library — multi-dialect, uppercase keywords, standard indentation.
          Formatting is best-effort, not SQL validation: parse errors are shown when detected, but malformed text can still be rearranged.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="SQL dialect">
              {DIALECTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={dialect === d.id}
                  onClick={() => setDialect(d.id)}
                  className={`rounded-md border px-3 py-1.5 text-sm ${
                    dialect === d.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <label htmlFor="sql-input" className="mb-1 block text-sm font-medium">SQL input</label>
            <textarea
              id="sql-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={6}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}

            {result.formatted !== undefined && (
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="sql-output" className="text-sm font-medium">Formatted</label>
                  <button
                    type="button"
                    onClick={copy}
                    className="rounded-md border px-2.5 py-1 text-xs hover:bg-muted"
                  >
                    {copied ? "copied" : "copy"}
                  </button>
                </div>
                <textarea
                  id="sql-output"
                  readOnly
                  value={result.formatted}
                  rows={Math.min(16, result.formatted.split("\n").length + 1)}
                  className="w-full rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm"
                  data-testid="sql-output"
                />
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

export default SqlFormatter;
