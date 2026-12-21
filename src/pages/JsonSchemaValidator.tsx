import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { validateJson } from "@/lib/jsonSchemaValidateCore";

const SAMPLE_SCHEMA = JSON.stringify({
  type: "object",
  properties: {
    name: { type: "string", minLength: 1 },
    price: { type: "number", minimum: 0 },
    tags: { type: "array", items: { type: "string" }, uniqueItems: true },
  },
  required: ["name", "price"],
}, null, 2);
const SAMPLE_DATA = '{\n  "name": "Cashews",\n  "price": 12.5,\n  "tags": ["nuts", "sale"]\n}';

const JsonSchemaValidator: React.FC = () => {
  const [schema, setSchema] = useState(SAMPLE_SCHEMA);
  const [data, setData] = useState(SAMPLE_DATA);

  const result = useMemo(() => validateJson(schema, data), [schema, data]);

  const relatedTools = webTools.filter((t) =>
    ["json-schema-infer", "json-formatter", "yaml-json-converter"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="json-schema-validator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">JSON Schema Validator</h1>
        <p className="mb-6 text-muted-foreground">
          Validate JSON data against a JSON Schema using ajv — the reference implementation.
          Draft-07, 2019-09, and 2020-12 are supported; every violation is reported with its exact document path.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="jsv-schema" className="mb-1 block text-sm font-medium">Schema</label>
                <textarea
                  id="jsv-schema"
                  value={schema}
                  onChange={(e) => setSchema(e.target.value)}
                  rows={12}
                  className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs"
                  spellCheck={false}
                />
              </div>
              <div>
                <label htmlFor="jsv-data" className="mb-1 block text-sm font-medium">Data</label>
                <textarea
                  id="jsv-data"
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  rows={12}
                  className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs"
                  spellCheck={false}
                />
              </div>
            </div>

            {result.schemaError && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.schemaError}</p>
            )}
            {result.dataError && (
              <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{result.dataError}</p>
            )}

            {!result.schemaError && !result.dataError && (
              <div
                className={`mt-4 rounded-md border px-3 py-2 text-sm font-medium ${
                  result.valid
                    ? "border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
                    : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                }`}
                data-testid="jsv-verdict"
              >
                {result.valid ? "Data satisfies the schema" : `${result.errors.length} violation${result.errors.length === 1 ? "" : "s"}`}
              </div>
            )}

            {result.errors.length > 0 && (
              <ul className="mt-3 space-y-1" data-testid="jsv-errors">
                {result.errors.map((e, i) => (
                  <li key={i} className="font-mono text-xs text-red-700 dark:text-red-400">{e.message}</li>
                ))}
              </ul>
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

export default JsonSchemaValidator;
