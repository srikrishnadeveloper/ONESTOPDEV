import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { lookupByExtension, lookupByMimeType } from "@/lib/mimeCore";

const MimeTypeLookup: React.FC = () => {
  const [input, setInput] = useState("webp");
  const [mode, setMode] = useState<"ext" | "mime">("ext");

  const result = useMemo(
    () => (mode === "ext" ? lookupByExtension(input) : lookupByMimeType(input)),
    [input, mode]
  );

  const relatedTools = webTools.filter((t) =>
    ["file-checksum-verifier", "api-request-tester", "http-status-codes"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="mime-type-lookup" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">MIME Type Lookup</h1>
        <p className="mb-6 text-muted-foreground">
          Resolve file extensions to MIME types and back using mime-db — the same
          IANA-registry-backed database express and nginx serve from.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex gap-2" role="group" aria-label="Lookup direction">
              <button type="button" onClick={() => { setMode("ext"); setInput("webp"); }}
                aria-pressed={mode === "ext"}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${mode === "ext" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                Extension → MIME
              </button>
              <button type="button" onClick={() => { setMode("mime"); setInput("application/json"); }}
                aria-pressed={mode === "mime"}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${mode === "mime" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                MIME → Extension
              </button>
            </div>

            <label htmlFor="mime-input" className="mb-1 block text-sm font-medium">
              {mode === "ext" ? "File extension" : "MIME type"}
            </label>
            <input
              id="mime-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === "ext" ? "pdf, webp, mp4…" : "application/json, image/png…"}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            {mode === "ext" && (
              <div className="mt-2 flex flex-wrap gap-2">
                {["pdf", "webp", "mp4", "woff2", "avif"].map((ex) => (
                  <button key={ex} type="button" onClick={() => setInput(ex)}
                    className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-muted">
                    {ex}
                  </button>
                ))}
              </div>
            )}

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.output && (
              <div className="mt-4" data-testid="mime-output">
                <p className="text-sm font-medium">{mode === "ext" ? "MIME type" : "Canonical extension"}</p>
                <p className="mt-1 rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm" data-testid="mime-result">
                  {result.output}
                </p>
                {result.charset && (
                  <p className="mt-2 text-sm text-muted-foreground">Default charset: {result.charset}</p>
                )}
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

export default MimeTypeLookup;
