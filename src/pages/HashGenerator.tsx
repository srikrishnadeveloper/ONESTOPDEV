import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Shield, AlertTriangle, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { digestAll, hashingAvailable, type HashResult } from "@/lib/hashCore";

const HashGenerator: React.FC = () => {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<HashResult[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const available = hashingAvailable();

  useEffect(() => {
    if (!available) return;
    let cancelled = false;
    digestAll(input).then((rs) => {
      if (!cancelled) setResults(rs);
    });
    return () => {
      cancelled = true;
    };
  }, [input, available]);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1500);
    } catch {
      // clipboard unavailable — selection remains possible manually
    }
  };

  const relatedTools = webTools.filter((t) => ["jwt-decoder", "uuid-generator", "base64-encoder-decoder"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="hash-generator" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Hash Generator</h1>
            <p className="text-sm text-muted-foreground">
              SHA digests computed entirely in your browser — input never leaves the page.
            </p>
          </div>
        </div>

        {!available && (
          <Card className="mb-6 border-destructive/40">
            <CardContent className="pt-6">
              <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                WebCrypto is unavailable in this browser context — hashing needs a secure (https or localhost) origin.
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Label htmlFor="hash-input" className="mb-2 block text-sm font-medium">
              Text to hash
            </Label>
            <textarea
              id="hash-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="type or paste anything…"
              rows={4}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck={false}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Input is UTF-8 encoded before hashing — multibyte characters therefore digest differently than their
              visible character count suggests. The byte count below is the honest hashed length.
            </p>
          </CardContent>
        </Card>

        {available && results.length > 0 && (
          <div className="mb-8 space-y-3">
            {results.map((r) => (
              <Card key={r.algorithm}>
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">{r.algorithm}</span>
                    <button
                      type="button"
                      onClick={() => copy(r.hex)}
                      className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                      aria-label={`Copy ${r.algorithm} digest`}
                    >
                      {copied === r.hex ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copied === r.hex ? "copied" : "copy"}
                    </button>
                  </div>
                  <p className="mt-2 break-all font-mono text-xs leading-relaxed">{r.hex}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{r.inputBytes} input bytes hashed</p>
                </CardContent>
              </Card>
            ))}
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

export default HashGenerator;
