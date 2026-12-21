import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Contrast, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseHexColor, contrastRatio, evaluateContrast, suggestFallback, type ContrastVerdict } from "@/lib/contrastCore";

interface Evaluation {
  ratio: number;
  verdict: ContrastVerdict;
  fallback: 'black' | 'white';
  fg: string;
  bg: string;
}

const VerdictRow = ({ label, pass, threshold }: { label: string; pass: boolean; threshold: string }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-sm">{label}</span>
    <span className={`flex items-center gap-1.5 text-sm font-medium ${pass ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
      {pass ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}
      {pass ? 'Pass' : 'Fail'}
      <span className="text-xs font-normal text-muted-foreground">({threshold})</span>
    </span>
  </div>
);

const ContrastChecker: React.FC = () => {
  const [fgInput, setFgInput] = useState("#1a2b3c");
  const [bgInput, setBgInput] = useState("#ffffff");
  const [result, setResult] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const fg = parseHexColor(fgInput);
      const bg = parseHexColor(bgInput);
      const ratio = contrastRatio(fg, bg);
      setResult({
        ratio,
        verdict: evaluateContrast(ratio),
        fallback: suggestFallback(bg),
        fg: fgInput,
        bg: bgInput,
      });
      setError(null);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Check both colors');
    }
  }, [fgInput, bgInput]);

  const relatedTools = webTools.filter((t) => ["color-palette", "css-gradient-generator", "meta-tag-generator"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="contrast-checker" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Contrast className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Color Contrast Checker</h1>
            <p className="text-sm text-muted-foreground">
              WCAG 2.x contrast ratios for text and interface colors — know before you ship.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fg-color" className="mb-2 block text-sm font-medium">Text color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick text color"
                    value={/^#[0-9a-fA-F]{6}$/.test(fgInput) ? fgInput : '#000000'}
                    onChange={(e) => setFgInput(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border"
                  />
                  <Input
                    id="fg-color"
                    value={fgInput}
                    onChange={(e) => setFgInput(e.target.value)}
                    className="font-mono text-sm"
                    spellCheck={false}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="bg-color" className="mb-2 block text-sm font-medium">Background color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Pick background color"
                    value={/^#[0-9a-fA-F]{6}$/.test(bgInput) ? bgInput : '#ffffff'}
                    onChange={(e) => setBgInput(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border"
                  />
                  <Input
                    id="bg-color"
                    value={bgInput}
                    onChange={(e) => setBgInput(e.target.value)}
                    className="font-mono text-sm"
                    spellCheck={false}
                  />
                </div>
              </div>
            </div>
            {error && (
              <div aria-live="polite" className="mt-3 flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div
                  className="mb-4 rounded-lg p-6 text-center text-lg font-medium"
                  style={{ color: result.fg, backgroundColor: result.bg }}
                >
                  The quick brown fox jumps over the lazy dog
                </div>
                <div className="text-center">
                  <span className="text-3xl font-semibold tracking-tight">{result.ratio.toFixed(2)}:1</span>
                  <p className="text-sm text-muted-foreground">contrast ratio</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-2 text-lg font-medium">WCAG verdicts</h2>
                <div className="divide-y">
                  <VerdictRow label="AA — normal text" pass={result.verdict.aaNormal} threshold="4.5:1" />
                  <VerdictRow label="AA — large text (18pt+ / 14pt bold+)" pass={result.verdict.aaLarge} threshold="3:1" />
                  <VerdictRow label="AA — icons & interactive elements" pass={result.verdict.aaUi} threshold="3:1" />
                  <VerdictRow label="AAA — normal text" pass={result.verdict.aaaNormal} threshold="7:1" />
                  <VerdictRow label="AAA — large text" pass={result.verdict.aaaLarge} threshold="4.5:1" />
                </div>
                {!result.verdict.aaNormal && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    This background pairs best with <strong>{result.fallback}</strong> text ({result.fallback === 'black' ? 'dark on light' : 'light on dark'}).
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {relatedTools.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 text-lg font-medium">Related tools</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((tool) => (
                <WebToolCard key={tool.id} name={tool.name} description={tool.description} tags={tool.tags} slug={tool.slug} icon={tool.icon} url={tool.url} />
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ContrastChecker;
