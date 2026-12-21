import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import {
  ABSOLUTE_PER_INCH,
  convertAbsolute,
  pxToRem,
  remToPx,
  pxToViewport,
  viewportToPx,
  roundDisplay,
} from "@/lib/cssUnitsCore";

const ABSOLUTE_UNITS = Object.keys(ABSOLUTE_PER_INCH);

const CssUnitConverter: React.FC = () => {
  const [absValue, setAbsValue] = useState("16");
  const [absFrom, setAbsFrom] = useState("px");
  const [rootSize, setRootSize] = useState("16");
  const [pxValue, setPxValue] = useState("16");
  const [viewportSize, setViewportSize] = useState("1200");

  const absNum = parseFloat(absValue);
  const absValid = absValue.trim() !== "" && Number.isFinite(absNum);

  const rootNum = parseFloat(rootSize);
  const rootValid = Number.isFinite(rootNum) && rootNum > 0;
  const pxNum = parseFloat(pxValue);
  const pxValid = pxValue.trim() !== "" && Number.isFinite(pxNum);

  const vpNum = parseFloat(viewportSize);
  const vpValid = Number.isFinite(vpNum) && vpNum > 0;

  const absResults = useMemo(() => {
    if (!absValid) return null;
    return ABSOLUTE_UNITS.filter((u) => u !== absFrom).map((u) => ({
      unit: u,
      value: convertAbsolute(absNum, absFrom, u),
    }));
  }, [absNum, absFrom, absValid]);

  const relatedTools = webTools.filter((t) =>
    ["color-converter", "css-formatter", "box-shadow-generator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="css-unit-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">CSS Unit Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert between CSS length units. Absolute units follow the spec exactly
          (96px per inch); rem and viewport units depend on context you supply.
        </p>

        <div className="grid gap-6">
          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-3 text-sm font-medium">Absolute units</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="cu-abs-value" className="sr-only">value</label>
                <input
                  id="cu-abs-value"
                  type="number"
                  value={absValue}
                  onChange={(e) => setAbsValue(e.target.value)}
                  className="w-32 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                />
                <label htmlFor="cu-abs-from" className="sr-only">from unit</label>
                <select
                  id="cu-abs-from"
                  value={absFrom}
                  onChange={(e) => setAbsFrom(e.target.value)}
                  className="rounded-md border bg-background px-3 py-2 text-sm"
                >
                  {ABSOLUTE_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              {absValue.trim() !== "" && !absValid && (
                <p role="alert" className="mt-2 text-sm text-destructive">enter a finite number</p>
              )}
              {absResults && (
                <div className="mt-3 overflow-x-auto rounded-md border">
                  <table className="w-full text-sm">
                    <tbody>
                      {absResults.map((r) => (
                        <tr key={r.unit} className="border-b last:border-0">
                          <td className="px-3 py-2 font-mono font-medium">{r.unit}</td>
                          <td className="px-3 py-2 font-mono">{r.value === null ? "—" : roundDisplay(r.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-3 text-sm font-medium">px ↔ rem (depends on root font size)</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="cu-px" className="text-sm">px</label>
                <input
                  id="cu-px"
                  type="number"
                  value={pxValue}
                  onChange={(e) => setPxValue(e.target.value)}
                  className="w-28 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                />
                <label htmlFor="cu-root" className="text-sm">root size</label>
                <input
                  id="cu-root"
                  type="number"
                  value={rootSize}
                  onChange={(e) => setRootSize(e.target.value)}
                  className="w-24 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                />
              </div>
              {!rootValid && (
                <p role="alert" className="mt-2 text-sm text-destructive">root font size must be a positive number</p>
              )}
              {rootValid && pxValid && (
                <p role="status" className="mt-3 font-mono text-sm">
                  {pxNum}px = {roundDisplay(pxToRem(pxNum, rootNum) ?? NaN)}rem
                  {" · "}
                  {roundDisplay(remToPx(1, rootNum) ?? NaN)}px per 1rem
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-3 text-sm font-medium">px ↔ vw/vh (depends on viewport size)</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="cu-vp" className="text-sm">viewport px</label>
                <input
                  id="cu-vp"
                  type="number"
                  value={viewportSize}
                  onChange={(e) => setViewportSize(e.target.value)}
                  className="w-28 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                />
              </div>
              {!vpValid && (
                <p role="alert" className="mt-2 text-sm text-destructive">viewport size must be a positive number</p>
              )}
              {vpValid && pxValid && (
                <p role="status" className="mt-3 font-mono text-sm">
                  {pxNum}px = {roundDisplay(pxToViewport(pxNum, vpNum) ?? NaN)}vw/vh
                  {" · "}
                  100vw/vh = {roundDisplay(viewportToPx(100, vpNum) ?? NaN)}px
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <section aria-labelledby="cu-related" className="mt-8">
          <h2 id="cu-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default CssUnitConverter;
