import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { simulateAll } from "@/lib/colorBlindCore";

const DEFAULT_PALETTE = ["#e53e3e", "#38a169", "#3182ce", "#d69e2e", "#805ad5", "#dd6b20"];

const ColorBlindSimulator: React.FC = () => {
  const [paletteText, setPaletteText] = useState(DEFAULT_PALETTE.join("\n"));

  const colors = useMemo(() => {
    const entries: { input: string; valid: boolean; hex?: string }[] = [];
    for (const line of paletteText.split(/\n+/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const ok = /^#?[0-9a-fA-F]{6}$/.test(trimmed);
      entries.push({ input: trimmed, valid: ok, hex: ok ? (trimmed.startsWith("#") ? trimmed : "#" + trimmed) : undefined });
    }
    return entries;
  }, [paletteText]);

  const invalid = colors.filter(c => !c.valid);

  const relatedTools = webTools.filter((t) =>
    ["contrast-checker", "color-converter", "color-palette-tool"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="color-blindness-simulator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Color-Blindness Simulator</h1>
        <p className="mb-6 text-muted-foreground">
          Preview a palette as seen with the four major color-vision deficiencies, using the
          Machado et al. (2009) simulation matrices at full severity. Note: the simulation operates
          in gamma-corrected space — the standard pragmatic approximation in accessibility tooling.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="palette-input" className="mb-1 block text-sm font-medium">Palette hex colors (one per line)</label>
            <textarea
              id="palette-input"
              value={paletteText}
              onChange={(e) => setPaletteText(e.target.value)}
              rows={5}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            {invalid.length > 0 && (
              <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
                Not valid 6-digit hex colors: {invalid.map(c => `"${c.input}"`).join(", ")}
              </p>
            )}

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm" data-testid="simulation-table">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-2 pr-4 font-medium">Vision type</th>
                    {colors.filter(c => c.valid).map((c, i) => (
                      <th key={i} className="py-2 pr-2 font-mono text-xs font-medium">{c.hex}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 pr-4 font-medium">Normal vision</td>
                    {colors.filter(c => c.valid).map((c, i) => (
                      <td key={i} className="py-1 pr-2">
                        <div className="h-10 w-16 rounded" style={{ backgroundColor: c.hex }} role="img" aria-label={`${c.hex} normal`} />
                      </td>
                    ))}
                  </tr>
                  {(["protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as const).map((type) => (
                    <tr key={type} className="border-b last:border-0">
                      <td className="py-2 pr-4">{type.charAt(0).toUpperCase() + type.slice(1)}</td>
                      {colors.filter(c => c.valid).map((c, i) => {
                        const sim = simulateAll(c.hex!).find(s => s.type === type)!;
                        return (
                          <td key={i} className="py-1 pr-2">
                            <div
                              className="h-10 w-16 rounded border border-black/10"
                              style={{ backgroundColor: sim.hex }}
                              role="img" aria-label={`${c.hex} as ${type}: ${sim.hex}`}
                              title={sim.hex}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Hover any swatch for its simulated hex value. If two colors look alike in a row, they are
              confusable for that vision type — pair this tool with the contrast checker for accessible palettes.
            </p>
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

export default ColorBlindSimulator;
