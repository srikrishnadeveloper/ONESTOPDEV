import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { jsoncToJson } from "@/lib/jsoncCore";

const SAMPLE = `{
  // tsconfig-style JSONC
  "compilerOptions": {
    "strict": true, // no cheating
    "target": "ES2022",
  },
  "include": ["src"], // trailing comma above is fine
}
`;

const JsoncConverter: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => jsoncToJson(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "yaml-json-converter", "dotenv-parser"].includes(t.slug)
  );

  const copy = async () => {
    if (!result.json) return;
    await navigator.clipboard.writeText(result.json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="jsonc-to-json" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">JSONC → Strict JSON Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Strip comments and trailing commas from tsconfig/vscode-style JSONC into strict JSON.
          Parsed with Microsoft's reference parser — comment-like text inside string values survives
          correctly. Output is normalized to 2-space indentation.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="jsonc-input" className="mb-1 block text-sm font-medium">JSONC input</label>
            <textarea
              id="jsonc-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={9}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.json && (
              <div className="mt-4" data-testid="jsonc-output">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Strict JSON</p>
                  <button type="button" onClick={copy}
                    className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="mt-2 max-h-80 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs whitespace-pre">{result.json}</pre>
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

export default JsoncConverter;
