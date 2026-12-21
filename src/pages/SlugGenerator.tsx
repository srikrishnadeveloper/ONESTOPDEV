import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeSlug } from "@/lib/slugifyCore";

const SlugGenerator: React.FC = () => {
  const [input, setInput] = useState("Café Menus — What's New in 2026?");
  const [asciiOnly, setAsciiOnly] = useState(false);
  const [maxLength, setMaxLength] = useState(0);

  const analysis = useMemo(
    () => analyzeSlug(input, { asciiOnly, maxLength }),
    [input, asciiOnly, maxLength]
  );

  const relatedTools = webTools.filter((t) =>
    ["text-case-converter", "url-encoder-decoder", "meta-tag-generator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="slug-generator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">URL Slug Generator</h1>
        <p className="mb-6 text-muted-foreground">
          Turn titles into URL-safe slugs. Latin diacritics fold to ASCII (café → cafe);
          non-Latin scripts are preserved by default since modern URLs handle Unicode —
          including the combining marks Indic scripts depend on.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="slug-input" className="mb-1 block text-sm font-medium">Title</label>
            <textarea
              id="slug-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={asciiOnly}
                  onChange={(e) => setAsciiOnly(e.target.checked)}
                  className="h-4 w-4"
                />
                ASCII only (strip non-Latin scripts)
              </label>
              <label htmlFor="slug-maxlen" className="flex items-center gap-2 text-sm">
                Max length
                <input
                  id="slug-maxlen"
                  type="number"
                  min={0}
                  max={200}
                  value={maxLength}
                  onChange={(e) => setMaxLength(Number(e.target.value) || 0)}
                  className="w-20 rounded-md border bg-background px-2 py-1 text-sm"
                />
                <span className="text-xs text-muted-foreground">(0 = unlimited; Unicode characters count as one)</span>
              </label>
            </div>

            <div className="mt-4">
              <span className="mb-1 block text-sm font-medium" id="slug-output-label">Slug</span>
              <output
                aria-labelledby="slug-output-label"
                className="block w-full rounded-md border bg-muted px-3 py-2 font-mono text-sm"
              >
                {analysis.slug || "—"}
              </output>
              <p className="mt-2 text-xs text-muted-foreground">
                {analysis.charsIn} characters in → {analysis.charsOut} out
                {analysis.folded > 0 && `, ${analysis.folded} diacritic${analysis.folded === 1 ? "" : "s"} folded`}
                {analysis.stripped > 0 && `, ${analysis.stripped} unsupported removed`}
              </p>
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

export default SlugGenerator;
