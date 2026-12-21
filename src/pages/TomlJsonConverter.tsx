import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { tomlToJson, jsonToToml } from "@/lib/tomlCore";

const TOML_EXAMPLE = `title = "My App"

[server]
host = "localhost"
ports = [8000, 8001]

[server.tls]
enabled = true`;

const JSON_EXAMPLE = `{
  "name": "my-app",
  "version": "1.0.0",
  "database": {
    "host": "localhost",
    "port": 5432
  }
}`;

const TomlJsonConverter: React.FC = () => {
  const [input, setInput] = useState(TOML_EXAMPLE);
  const [direction, setDirection] = useState<"toml-to-json" | "json-to-toml">("toml-to-json");

  const result = useMemo(
    () => (direction === "toml-to-json" ? tomlToJson(input) : jsonToToml(input)),
    [input, direction]
  );

  const relatedTools = webTools.filter((t) =>
    ["yaml-json-converter", "json-formatter", "dotenv-parser"].includes(t.slug)
  );

  const switchDirection = (dir: "toml-to-json" | "json-to-toml") => {
    setDirection(dir);
    setInput(dir === "toml-to-json" ? TOML_EXAMPLE : JSON_EXAMPLE);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="toml-json-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">TOML ↔ JSON Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert between TOML and JSON using the spec-compliant smol-toml library.
          Values with no TOML representation (null) are refused rather than silently dropped.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex gap-2" role="group" aria-label="Conversion direction">
              <button
                type="button"
                onClick={() => switchDirection("toml-to-json")}
                aria-pressed={direction === "toml-to-json"}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${direction === "toml-to-json" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                TOML → JSON
              </button>
              <button
                type="button"
                onClick={() => switchDirection("json-to-toml")}
                aria-pressed={direction === "json-to-toml"}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${direction === "json-to-toml" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                JSON → TOML
              </button>
            </div>

            <label htmlFor="toml-input" className="mb-1 block text-sm font-medium">
              {direction === "toml-to-json" ? "TOML input" : "JSON input"}
            </label>
            <textarea
              id="toml-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.output && (
              <div className="mt-4" data-testid="toml-output">
                <p className="text-sm font-medium">{direction === "toml-to-json" ? "JSON output" : "TOML output"}</p>
                <pre className="mt-1 overflow-x-auto rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{result.output}</pre>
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

export default TomlJsonConverter;
