import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeXml, formatXml } from "@/lib/xmlFormatCore";
import { Copy, Check } from "lucide-react";

const SAMPLE = '<catalog><book id="1"><title>Example</title><price>10.5</price></book><book id="2"><title>Other</title></book></catalog>';

const XmlFormatter: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => analyzeXml(input), [input]);
  const formatted = useMemo(() => formatXml(input), [input]);

  const copyFormatted = async () => {
    if ("error" in formatted) return;
    try {
      await navigator.clipboard.writeText(formatted.formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "html-validator", "markdown-preview"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="xml-formatter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">XML Formatter & Validator</h1>
        <p className="mb-6 text-muted-foreground">
          Validate and pretty-print XML with the browser's native parser. Mixed content
          (text alongside elements) stays inline — reformatting it would corrupt
          significant whitespace.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="xf-input" className="mb-1 block text-sm font-medium">XML</label>
            <textarea
              id="xf-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={7}
              spellCheck={false}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />

            {input.trim() && (
              analysis.valid ? (
                <p role="status" className="mt-2 text-sm text-green-700 dark:text-green-400">
                  valid — root &lt;{analysis.rootTag}&gt;, {analysis.elementCount} elements, depth {analysis.depth}
                </p>
              ) : (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  {analysis.error}{analysis.errorLine ? ` (line ${analysis.errorLine})` : ""}
                </p>
              )
            )}

            {analysis.valid && !("error" in formatted) && input.trim() && (
              <>
                <div className="mb-1 mt-4 flex items-center">
                  <h2 className="text-sm font-medium">Formatted</h2>
                  <button
                    type="button"
                    onClick={copyFormatted}
                    aria-label="Copy formatted XML"
                    className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "copied" : "copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{formatted.formatted}</pre>
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="xf-related" className="mt-8">
          <h2 id="xf-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default XmlFormatter;
