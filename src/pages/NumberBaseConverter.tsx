import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Binary, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseExact, convertAll, BASE_LABELS, type Base } from "@/lib/baseConvertCore";

const BASES: Base[] = [2, 8, 10, 16];

const NumberBaseConverter: React.FC = () => {
  const [input, setInput] = useState("");
  const [base, setBase] = useState<Base>(10);
  const [copied, setCopied] = useState<Base | null>(null);

  const parsed = parseExact(input, base);
  const conversions = parsed.value !== null ? convertAll(parsed.value) : null;

  const copy = async (text: string, which: Base) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied((c) => (c === which ? null : c)), 1500);
    } catch {
      // clipboard unavailable — output remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["unix-timestamp-converter", "hash-generator", "color-palette"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="number-base-converter" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Binary className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Number Base Converter</h1>
            <p className="text-sm text-muted-foreground">
              Binary, octal, decimal, hexadecimal — exact past 2<sup>53</sup> where parseInt goes lossy.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Input base">
              {BASES.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBase(b)}
                  aria-pressed={base === b}
                  className={`rounded-md border px-3 py-1.5 text-sm ${base === b ? "border-primary bg-primary/10 font-medium" : "text-muted-foreground hover:bg-muted"}`}
                >
                  {BASE_LABELS[b]}
                </button>
              ))}
            </div>

            <Label htmlFor="base-input" className="mb-2 block text-sm font-medium">
              {BASE_LABELS[base]} value
            </Label>
            <input
              id="base-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={base === 16 ? "ff or 0xff…" : base === 2 ? "1111 or 0b1111…" : base === 8 ? "17 or 0o17…" : "255…"}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck={false}
              inputMode="text"
            />

            {parsed.error && (
              <p role="alert" className="mt-3 text-sm text-destructive">{parsed.error}</p>
            )}
          </CardContent>
        </Card>

        {conversions && (
          <div className="mb-8 space-y-3">
            {BASES.map((b) => (
              <Card key={b} className={b === base ? "opacity-60" : ""}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold capitalize">{BASE_LABELS[b]}{b === base ? " (input)" : ""}</span>
                    <button
                      type="button"
                      onClick={() => copy(conversions[b], b)}
                      className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                      aria-label={`Copy ${BASE_LABELS[b]} value`}
                    >
                      {copied === b ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copied === b ? "copied" : "copy"}
                    </button>
                  </div>
                  <p className="mt-2 break-all font-mono text-sm leading-relaxed">{conversions[b]}</p>
                </CardContent>
              </Card>
            ))}
            <p className="text-xs text-muted-foreground">
              Values convert through BigInt digit-by-digit — 64-bit hex values stay exact instead of rounding
              the way parseInt does past 2<sup>53</sup>.
            </p>
          </div>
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

export default NumberBaseConverter;
