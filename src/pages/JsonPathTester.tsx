import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { evaluateJsonPath } from "@/lib/jsonPathCore";

const SAMPLE_JSON = JSON.stringify({
  store: {
    book: [
      { category: "reference", author: "Nigel Rees", title: "Sayings of the Century", price: 8.95 },
      { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
      { category: "fiction", author: "Herman Melville", title: "Moby Dick", price: 8.99 },
    ],
    bicycle: { color: "red", price: 19.95 },
  },
}, null, 2);

const JsonPathTester: React.FC = () => {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [path, setPath] = useState("$.store.book[*].author");
  const result = useMemo(() => evaluateJsonPath(jsonText, path), [jsonText, path]);

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "json-schema-validator", "json-schema-infer"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="jsonpath-tester" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">JSONPath Tester</h1>
        <p className="mb-6 text-muted-foreground">
          Evaluate Goessner-style JSONPath expressions against JSON documents using jsonpath-plus.
          Note: zero matches does not distinguish "no data matched" from leniently-accepted bad syntax —
          the library does not reject malformed expressions.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="jp-path" className="mb-1 block text-sm font-medium">JSONPath expression</label>
            <input
              id="jp-path"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {["$.store.book[*].author", "$..price", "$.store.book[?(@.price < 9)].title", "$.store.bicycle.color"].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setPath(ex)}
                  className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-muted"
                >
                  {ex.length > 34 ? ex.slice(0, 34) + "…" : ex}
                </button>
              ))}
            </div>

            <label htmlFor="jp-json" className="mb-1 mt-4 block text-sm font-medium">JSON document</label>
            <textarea
              id="jp-json"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={10}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-xs"
              spellCheck={false}
            />

            {result.jsonError && (
              <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{result.jsonError}</p>
            )}
            {result.error && !result.jsonError && (
              <p role="alert" className="mt-2 text-sm text-amber-700 dark:text-amber-400">{result.error}</p>
            )}

            {result.matches !== undefined && !result.jsonError && (
              <div className="mt-4" data-testid="jp-results">
                <p className="text-sm font-medium" data-testid="jp-count">
                  {result.matchCount} match{result.matchCount === 1 ? "" : "es"}
                </p>
                <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto" tabIndex={0}>
                  {result.matches.map((m, i) => (
                    <li key={i} className="rounded border bg-muted/40 px-2 py-1 font-mono text-xs">
                      <span className="text-muted-foreground">{m.path}</span>
                      <br />
                      <span>{typeof m.value === "object" ? JSON.stringify(m.value) : String(m.value)}</span>
                    </li>
                  ))}
                </ul>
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

export default JsonPathTester;
