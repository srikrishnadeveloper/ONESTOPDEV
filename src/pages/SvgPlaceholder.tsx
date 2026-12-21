import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { buildPlaceholder } from "@/lib/svgPlaceholderCore";

const SvgPlaceholder: React.FC = () => {
  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(360);
  const [background, setBackground] = useState("#334155");
  const [foreground, setForeground] = useState("#e2e8f0");
  const [text, setText] = useState("");
  const [copied, setCopied] = useState<"svg" | "uri" | null>(null);

  const result = useMemo(
    () => buildPlaceholder({ width, height, background, foreground, text: text || undefined }),
    [width, height, background, foreground, text]
  );

  const relatedTools = webTools.filter((t) =>
    ["css-gradient-generator", "box-shadow-generator", "color-converter"].includes(t.slug)
  );

  const copy = async (kind: "svg" | "uri") => {
    const v = kind === "svg" ? result.svg : result.dataUri;
    if (!v) return;
    await navigator.clipboard.writeText(v);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
  };

  const num = (setter: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    if (!Number.isNaN(v)) setter(v);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="svg-placeholder-generator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">SVG Placeholder Image Generator</h1>
        <p className="mb-6 text-muted-foreground">
          Lightweight placeholder images as SVG markup or ready-to-paste data URIs — no external
          service, no tracking, works offline. Text is XML-escaped safely, unicode survives intact.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <label htmlFor="ph-width" className="mb-1 block text-sm font-medium">Width</label>
                <input id="ph-width" type="number" value={width} onChange={num(setWidth)}
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm" />
              </div>
              <div>
                <label htmlFor="ph-height" className="mb-1 block text-sm font-medium">Height</label>
                <input id="ph-height" type="number" value={height} onChange={num(setHeight)}
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm" />
              </div>
              <div>
                <label htmlFor="ph-bg" className="mb-1 block text-sm font-medium">Background</label>
                <input id="ph-bg" type="color" value={background} onChange={(e) => setBackground(e.target.value)}
                  className="h-10 w-full rounded-md border bg-transparent" />
              </div>
              <div>
                <label htmlFor="ph-fg" className="mb-1 block text-sm font-medium">Text color</label>
                <input id="ph-fg" type="color" value={foreground} onChange={(e) => setForeground(e.target.value)}
                  className="h-10 w-full rounded-md border bg-transparent" />
              </div>
            </div>
            <div className="mt-4">
              <label htmlFor="ph-text" className="mb-1 block text-sm font-medium">
                Text <span className="font-normal text-muted-foreground">(empty = dimensions)</span>
              </label>
              <input id="ph-text" value={text} onChange={(e) => setText(e.target.value)}
                placeholder="640×360"
                className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm" />
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.svg && (
              <div className="mt-4" data-testid="placeholder-output">
                <div className="flex items-center justify-center rounded-md border bg-[repeating-conic-gradient(#e5e5e5_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px] dark:bg-[repeating-conic-gradient(#334155_0%_25%,#1e293b_0%_50%)] p-4">
                  <img src={result.dataUri} width={width} height={height}
                    alt={`Generated ${width}×${height} placeholder preview`}
                    className="max-w-full h-auto" />
                </div>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => copy("svg")}
                    className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                    {copied === "svg" ? "Copied" : "Copy SVG"}
                  </button>
                  <button type="button" onClick={() => copy("uri")}
                    className="rounded-md border px-3 py-1 text-xs hover:bg-muted">
                    {copied === "uri" ? "Copied" : "Copy data URI"}
                  </button>
                </div>
                <pre className="mt-2 max-h-32 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap break-all">{result.svg}</pre>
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

export default SvgPlaceholder;
