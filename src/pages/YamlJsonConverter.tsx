import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { yamlToJson, jsonToYaml } from "@/lib/yamlJsonCore";

const YAML_SAMPLE = "services:\n  - name: web\n    replicas: 2\n    ports: [8080, 8443]\n  - name: db\n    image: postgres:16\n";
const JSON_SAMPLE = '{\n  "name": "my-app",\n  "version": "1.2.0",\n  "private": true,\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build"\n  }\n}';

const YamlJsonConverter: React.FC = () => {
  const [mode, setMode] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [input, setInput] = useState(YAML_SAMPLE);

  const result = useMemo(() => {
    try {
      if (mode === "yaml-to-json") {
        const r = yamlToJson(input);
        return { output: r.jsonText, warnings: r.warnings, error: null as string | null };
      }
      return { output: jsonToYaml(input), warnings: [] as string[], error: null as string | null };
    } catch (e) {
      return { output: "", warnings: [] as string[], error: (e as Error).message };
    }
  }, [input, mode]);

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "json-csv-converter", "html-markdown-converter"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="yaml-json-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">YAML ↔ JSON Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert between YAML and JSON with the battle-tested js-yaml parser. Multi-document YAML
          is reported, never silently merged. Parse errors carry exact line and column. YAML 1.2
          semantics apply: unquoted <code>yes</code>/<code>no</code> remain strings, while <code>true</code>/<code>false</code> are booleans.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion direction">
              {([
                ["yaml-to-json", "YAML → JSON"],
                ["json-to-yaml", "JSON → YAML"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value);
                    setInput(value === "yaml-to-json" ? YAML_SAMPLE : JSON_SAMPLE);
                  }}
                  className={`rounded-md border px-3 py-1.5 text-sm ${
                    mode === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="yj-input" className="mb-1 block text-sm font-medium">
              {mode === "yaml-to-json" ? "YAML input" : "JSON input"}
            </label>
            <textarea
              id="yj-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}
            {result.warnings.map((w, i) => (
              <p key={i} role="status" className="mt-2 text-sm text-amber-600 dark:text-amber-400">{w}</p>
            ))}

            <label htmlFor="yj-output" className="mb-1 mt-4 block text-sm font-medium">
              {mode === "yaml-to-json" ? "JSON output" : "YAML output"}
            </label>
            <textarea
              id="yj-output"
              value={result.output}
              readOnly
              rows={10}
              className="w-full rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(result.output)}
              disabled={!result.output}
              className="mt-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50"
            >
              Copy output
            </button>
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

export default YamlJsonConverter;
