import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { inferSchema } from "@/lib/jsonSchemaCore";
import { Copy, Check } from "lucide-react";

const SAMPLE = JSON.stringify({
  id: 42,
  email: "user@example.com",
  tags: ["a", "b"],
  address: { city: "Chennai", pin: 600001 },
}, null, 2);

const JsonSchemaInfer: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => inferSchema(input), [input]);
  const schemaJson = useMemo(
    () => ("error" in result ? "" : JSON.stringify({ $schema: "http://json-schema.org/draft-07/schema#", ...result }, null, 2)),
    [result],
  );

  const copySchema = async () => {
    try {
      await navigator.clipboard.writeText(schemaJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "json-csv-converter", "api-request-tester"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="json-schema-infer" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">JSON Schema Inference</h1>
        <p className="mb-6 text-muted-foreground">
          Generate a draft-07 JSON Schema from example JSON. Inference from samples is always a
          guess — keys absent from a sample can't be detected, and array items are merged so
          optional keys surface when samples disagree.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="jsi-input" className="mb-1 block text-sm font-medium">Example JSON</label>
            <textarea
              id="jsi-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />
            {"error" in result ? (
              input.trim() ? (
                <p role="alert" className="mt-2 text-sm text-destructive">{result.error}</p>
              ) : null
            ) : (
              <>
                <div className="mb-1 mt-4 flex items-center">
                  <h2 className="text-sm font-medium">Inferred schema</h2>
                  <button
                    type="button"
                    onClick={copySchema}
                    aria-label="Copy inferred schema"
                    className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "copied" : "copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{schemaJson}</pre>
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="jsi-related" className="mt-8">
          <h2 id="jsi-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default JsonSchemaInfer;
