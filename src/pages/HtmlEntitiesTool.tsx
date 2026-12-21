import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { encodeEntities, analyzeEntities, type EncodeMode } from "@/lib/htmlEntitiesCore";

const HtmlEntitiesTool: React.FC = () => {
  const [input, setInput] = useState('<div class="example">Café & "quotes"</div>');
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [encodeMode, setEncodeMode] = useState<EncodeMode>("minimal");

  const encoded = useMemo(
    () => (mode === "encode" ? encodeEntities(input, encodeMode) : null),
    [input, encodeMode, mode]
  );
  const decoded = useMemo(
    () => (mode === "decode" ? analyzeEntities(input) : null),
    [input, mode]
  );

  const relatedTools = webTools.filter((t) =>
    ["html-validator", "html-to-jsx", "url-encoder-decoder"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="html-entity-encoder" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">HTML Entity Encoder / Decoder</h1>
        <p className="mb-6 text-muted-foreground">
          Convert between text and semicolon-terminated HTML entities using the complete
          HTML named-reference table. Unknown entities are left literal rather than guessed,
          malformed numeric references follow the HTML replacement rules, and astral characters
          encode as single entities (never broken surrogate pairs).
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Conversion direction">
              <button
                onClick={() => setMode("encode")}
                aria-pressed={mode === "encode"}
                className={`rounded-md px-4 py-2 text-sm font-medium ${mode === "encode" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Encode
              </button>
              <button
                onClick={() => setMode("decode")}
                aria-pressed={mode === "decode"}
                className={`rounded-md px-4 py-2 text-sm font-medium ${mode === "decode" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
              >
                Decode
              </button>
            </div>

            {mode === "encode" && (
              <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Encode mode">
                {(["minimal", "numeric", "all"] as EncodeMode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setEncodeMode(m)}
                    aria-pressed={encodeMode === m}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium ${encodeMode === m ? "bg-primary text-primary-foreground" : "bg-muted"}`}
                  >
                    {m === "minimal" ? "minimal (& < > \" ')" : m === "numeric" ? "numeric non-ASCII" : "everything numeric"}
                  </button>
                ))}
              </div>
            )}

            <label htmlFor="he-input" className="mb-1 block text-sm font-medium">
              {mode === "encode" ? "Text to encode" : "Entities to decode"}
            </label>
            <textarea
              id="he-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={5}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />

            <div className="mt-4">
              <span className="mb-1 block text-sm font-medium" id="he-output-label">Result</span>
              <textarea
                readOnly
                aria-labelledby="he-output-label"
                value={mode === "encode" ? encoded ?? "" : decoded?.decoded ?? ""}
                rows={5}
                className="w-full rounded-md border bg-muted px-3 py-2 font-mono text-sm"
              />
              {mode === "decode" && decoded && decoded.entities > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {decoded.entities} entit{decoded.entities === 1 ? "y" : "ies"} found
                  {decoded.unknown > 0 && ` — ${decoded.unknown} unknown, left literal`}
                  {decoded.replaced > 0 && ` — ${decoded.replaced} malformed numeric replaced as U+FFFD`}
                </p>
              )}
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

export default HtmlEntitiesTool;
