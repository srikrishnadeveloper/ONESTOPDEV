import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Link2, Copy, Check, ArrowDownUp } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { encodeUrl, decodeUrl, usesComponentEncoding, type EncodeMode } from "@/lib/urlCodecCore";

const UrlEncoderDecoder: React.FC = () => {
  const [encodeInput, setEncodeInput] = useState("");
  const [mode, setMode] = useState<EncodeMode>("component");
  const [decodeInput, setDecodeInput] = useState("");
  const [copied, setCopied] = useState<"enc" | "dec" | null>(null);

  const encoded = encodeInput ? encodeUrl(encodeInput, mode) : "";
  const decoded = decodeUrl(decodeInput);

  const copy = async (text: string, which: "enc" | "dec") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied((c) => (c === which ? null : c)), 1500);
    } catch {
      // clipboard unavailable — output remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["base64-encoder-decoder", "jwt-decoder", "api-request-tester"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="url-encoder-decoder" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Link2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">URL Encoder / Decoder</h1>
            <p className="text-sm text-muted-foreground">
              Percent-encoding with the component-vs-full-URL distinction made explicit — the most common misuse.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Encoding mode">
              {(["component", "full-url"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  aria-pressed={mode === m}
                  className={`rounded-md border px-3 py-1.5 text-sm ${mode === m ? "border-primary bg-primary/10 font-medium" : "text-muted-foreground hover:bg-muted"}`}
                >
                  {m === "component" ? "Component" : "Full URL"}
                </button>
              ))}
            </div>
            <p className="mb-4 text-xs text-muted-foreground">{usesComponentEncoding(mode)}</p>

            <Label htmlFor="encode-input" className="mb-2 block text-sm font-medium">Text to encode</Label>
            <textarea
              id="encode-input"
              value={encodeInput}
              onChange={(e) => setEncodeInput(e.target.value)}
              placeholder="type or paste text to encode…"
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck={false}
            />
            {encodeInput && (
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium">Encoded</span>
                  <button
                    type="button"
                    onClick={() => copy(encoded, "enc")}
                    className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                    aria-label="Copy encoded output"
                  >
                    {copied === "enc" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copied === "enc" ? "copied" : "copy"}
                  </button>
                </div>
                <output className="block select-all break-all rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{encoded}</output>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mb-6 flex items-center gap-2 text-muted-foreground" aria-hidden="true">
          <ArrowDownUp className="h-4 w-4" />
          <span className="text-xs uppercase tracking-wide">decode</span>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <Label htmlFor="decode-input" className="mb-2 block text-sm font-medium">Percent-encoded text to decode</Label>
            <textarea
              id="decode-input"
              value={decodeInput}
              onChange={(e) => setDecodeInput(e.target.value)}
              placeholder="paste percent-encoded text…"
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck={false}
            />
            {decodeInput && decoded.error && (
              <p role="alert" className="mt-3 text-sm text-destructive">{decoded.error}</p>
            )}
            {decodeInput && !decoded.error && (
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium">Decoded</span>
                  <button
                    type="button"
                    onClick={() => copy(decoded.output, "dec")}
                    className="-my-1 flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
                    aria-label="Copy decoded output"
                  >
                    {copied === "dec" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copied === "dec" ? "copied" : "copy"}
                  </button>
                </div>
                <output className="block select-all break-all rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm">{decoded.output}</output>
              </div>
            )}
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Malformed input is rejected honestly rather than passed through silently: every '%' must be
              followed by exactly two hex digits forming valid UTF-8.
            </p>
          </CardContent>
        </Card>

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

export default UrlEncoderDecoder;
