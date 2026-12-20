import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Palette, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseHex, parseRgb, rgbToHex, rgbToHsl, hslToRgb, formatRgb, formatHsl } from "@/lib/colorConvertCore";

const ColorConverter: React.FC = () => {
  const [hexInput, setHexInput] = useState("");
  const [rgbInput, setRgbInput] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const fromHex = parseHex(hexInput);
  const fromRgb = hexInput.trim() ? { rgb: null, error: null } : parseRgb(rgbInput);
  const rgb = fromHex.rgb ?? fromRgb.rgb;
  const error = hexInput.trim() ? fromHex.error : rgbInput.trim() ? fromRgb.error : null;

  const hex = rgb ? rgbToHex(rgb) : null;
  const hsl = rgb ? rgbToHsl(rgb) : null;
  const roundTripRgb = hsl ? hslToRgb(hsl) : null;

  const copy = async (text: string, which: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied((c) => (c === which ? null : c)), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const relatedTools = webTools.filter((t) => ["color-palette", "contrast-checker", "css-gradient-generator"].includes(t.slug));

  const rows = rgb && hex && hsl ? [
    { label: "hex", value: hex },
    { label: "rgb", value: formatRgb(rgb) },
    { label: "hsl", value: formatHsl(hsl) },
  ] : [];

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="color-converter" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Palette className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Color Converter</h1>
            <p className="text-sm text-muted-foreground">
              Hex, RGB and HSL with the CSS Color 4 math — verified against the specification's reference values.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="hex-input" className="mb-2 block text-sm font-medium">Hex</Label>
                <input
                  id="hex-input"
                  value={hexInput}
                  onChange={(e) => { setHexInput(e.target.value); if (e.target.value.trim()) setRgbInput(""); }}
                  placeholder="#ff8800"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  spellCheck={false}
                />
              </div>
              <div>
                <Label htmlFor="rgb-input" className="mb-2 block text-sm font-medium">or RGB</Label>
                <input
                  id="rgb-input"
                  value={rgbInput}
                  onChange={(e) => { setRgbInput(e.target.value); if (e.target.value.trim()) setHexInput(""); }}
                  placeholder="rgb(255, 136, 0)"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  spellCheck={false}
                />
              </div>
            </div>
            {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          </CardContent>
        </Card>

        {rgb && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div
                  className="h-20 w-20 shrink-0 rounded-lg border shadow-inner"
                  style={{ backgroundColor: hex ?? undefined }}
                  role="img"
                  aria-label={`Preview of color ${hex}`}
                />
                <div className="flex-1 space-y-2">
                  {rows.map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between gap-3">
                      <span className="w-10 text-xs font-semibold uppercase text-muted-foreground">{label}</span>
                      <output className="flex-1 select-all font-mono text-sm">{value}</output>
                      <button
                        type="button"
                        onClick={() => copy(value, label)}
                        className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                        aria-label={`Copy ${label} value`}
                      >
                        {copied === label ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                        {copied === label ? "copied" : "copy"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              {roundTripRgb && formatRgb(roundTripRgb) !== formatRgb(rgb) && (
                <p className="mt-4 text-xs text-muted-foreground" role="status">
                  HSL rounding note: converting back through integer HSL yields {formatRgb(roundTripRgb)} —
                  integer channels cannot represent every exact hue.
                </p>
              )}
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

export default ColorConverter;
