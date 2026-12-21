import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { computeClamp, sizeAtViewport } from "@/lib/cssClampCore";

const CssClampGenerator: React.FC = () => {
  const [minSize, setMinSize] = useState(16);
  const [maxSize, setMaxSize] = useState(32);
  const [minViewport, setMinViewport] = useState(320);
  const [maxViewport, setMaxViewport] = useState(1280);
  const [previewViewport, setPreviewViewport] = useState(768);

  const result = useMemo(() => {
    try {
      const r = computeClamp({ minSize, maxSize, minViewport, maxViewport });
      return { result: r, error: null as string | null };
    } catch (e) {
      return { result: null, error: (e as Error).message };
    }
  }, [minSize, maxSize, minViewport, maxViewport]);

  const previewSize = result.result ? sizeAtViewport(result.result, previewViewport) : null;

  const relatedTools = webTools.filter((t) =>
    ["css-unit-converter", "css-gradient-generator", "border-radius-generator"].includes(t.slug)
  );

  const num = (setter: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    if (!Number.isNaN(v)) setter(v);
  };

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="css-clamp-generator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">CSS clamp() Fluid Sizing Generator</h1>
        <p className="mb-6 text-muted-foreground">
          Generate fluid typography/spacing with correct slope-intercept math. The value grows linearly
          between the two viewport widths and clamps outside them — verified at both bounds.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {([
                ["Min size (px)", minSize, setMinSize, "clamp-minsize"],
                ["Max size (px)", maxSize, setMaxSize, "clamp-maxsize"],
                ["Min viewport (px)", minViewport, setMinViewport, "clamp-minvp"],
                ["Max viewport (px)", maxViewport, setMaxViewport, "clamp-maxvp"],
              ] as const).map(([label, value, setter, id]) => (
                <div key={id}>
                  <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
                  <input
                    id={id}
                    type="number"
                    value={value}
                    onChange={num(setter)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>

            {result.error && (
              <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}

            {result.result && (
              <>
                <label htmlFor="clamp-output" className="mb-1 mt-6 block text-sm font-medium">Generated CSS</label>
                <div className="flex items-center gap-2">
                  <input
                    id="clamp-output"
                    readOnly
                    value={result.result.clampCss}
                    className="w-full rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(result.result!.clampCss)}
                    className="shrink-0 rounded-md border px-3 py-2 text-sm hover:bg-muted"
                  >
                    Copy
                  </button>
                </div>

                <div className="mt-6">
                  <label htmlFor="clamp-preview" className="mb-1 block text-sm font-medium">
                    Preview at viewport width: {previewViewport}px → <strong>{previewSize?.toFixed(1)}px</strong>
                  </label>
                  <input
                    id="clamp-preview"
                    type="range"
                    min={160}
                    max={1920}
                    value={previewViewport}
                    onChange={(e) => setPreviewViewport(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <p
                    className="mt-3 transition-all"
                    style={{ fontSize: `${previewSize}px`, lineHeight: 1.2 }}
                    data-testid="clamp-preview-text"
                  >
                    Fluid type scales smoothly
                  </p>
                </div>
              </>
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

export default CssClampGenerator;
