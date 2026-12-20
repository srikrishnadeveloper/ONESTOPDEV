import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { FileCode, Copy, Check, ArrowDownUp } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { jsonToCsv, csvToJson } from "@/lib/jsonCsvCore";

type Direction = "json-to-csv" | "csv-to-json";

const JsonCsvConverter: React.FC = () => {
  const [direction, setDirection] = useState<Direction>("json-to-csv");
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const result = input.trim()
    ? direction === "json-to-csv" ? jsonToCsv(input) : csvToJson(input)
    : null;
  const output = result ? (direction === "json-to-csv" ? (result as ReturnType<typeof jsonToCsv>).csv : (result as ReturnType<typeof csvToJson>).json) : null;

  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const relatedTools = webTools.filter((t) => ["json-formatter", "url-encoder-decoder", "markdown-preview"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="json-csv-converter" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <FileCode className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">JSON ↔ CSV Converter</h1>
            <p className="text-sm text-muted-foreground">
              RFC 4180 quoting both directions — nested values rejected honestly rather than stringified into "[object Object]".
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Conversion direction">
              {(["json-to-csv", "csv-to-json"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDirection(d)}
                  aria-pressed={direction === d}
                  className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm ${direction === d ? "border-primary bg-primary/10 font-medium" : "text-muted-foreground hover:bg-muted"}`}
                >
                  <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                  {d === "json-to-csv" ? "JSON → CSV" : "CSV → JSON"}
                </button>
              ))}
            </div>

            <Label htmlFor="convert-input" className="mb-2 block text-sm font-medium">
              {direction === "json-to-csv" ? "JSON — an array of flat objects" : "CSV — first row must be the header"}
            </Label>
            <textarea
              id="convert-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={direction === "json-to-csv" ? '[{"name":"ada","age":36}]' : "name,age\nada,36"}
              rows={7}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck={false}
            />

            {result?.error && (
              <p role="alert" className="mt-3 text-sm text-destructive">{result.error}</p>
            )}
          </CardContent>
        </Card>

        {output && !result?.error && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">{direction === "json-to-csv" ? "CSV output" : "JSON output"}</span>
                <button
                  type="button"
                  onClick={copy}
                  className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                  aria-label="Copy converted output"
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? "copied" : "copy"}
                </button>
              </div>
              <pre className="max-h-96 overflow-auto rounded-md border bg-muted/40 px-3 py-2 font-mono text-xs leading-relaxed whitespace-pre-wrap">{output}</pre>
            </CardContent>
          </Card>
        )}

        <div className="mb-4">
          <h2 className="mb-3 text-lg font-semibold">Related tools</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <WebToolCard key={tool.id} name={tool.name} description={tool.description} tags={tool.tags} slug={tool.slug} icon={tool.icon} url={tool.url} />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default JsonCsvConverter;
