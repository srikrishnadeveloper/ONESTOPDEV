import React, { useEffect, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { computeHmac, type HmacAlgorithm, type HmacEncoding } from "@/lib/hmacCore";

const HmacGenerator: React.FC = () => {
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>("SHA-256");
  const [encoding, setEncoding] = useState<HmacEncoding>("hex");
  const [digest, setDigest] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!key || !message) {
      setDigest("");
      setError("");
      return;
    }
    computeHmac(key, message, algorithm, encoding).then((r) => {
      if (cancelled) return;
      setDigest(r.digest || "");
      setError(r.error || "");
    });
    return () => { cancelled = true; };
  }, [key, message, algorithm, encoding]);

  const relatedTools = webTools.filter((t) =>
    ["hash-generator", "jwt-decoder", "api-request-tester"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="hmac-generator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">HMAC Generator</h1>
        <p className="mb-6 text-muted-foreground">
          Compute keyed HMAC digests with WebCrypto — for reproducing and verifying webhook
          signatures (GitHub's <code>sha256=…</code>, Stripe, Shopify) during integration debugging.
          Everything stays in your browser.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4">
              <div>
                <label htmlFor="hmac-key" className="mb-1 block text-sm font-medium">Secret key</label>
                <input
                  id="hmac-key"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="webhook secret"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="hmac-message" className="mb-1 block text-sm font-medium">Message payload</label>
                <textarea
                  id="hmac-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder='{"ref":"refs/heads/main", …}'
                  rows={4}
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-xs"
                  spellCheck={false}
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <div>
                  <label htmlFor="hmac-algo" className="mb-1 block text-sm font-medium">Algorithm</label>
                  <select
                    id="hmac-algo"
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value as HmacAlgorithm)}
                    className="rounded-md border bg-transparent text-foreground px-3 py-2 text-sm"
                  >
                    <option>SHA-256</option>
                    <option>SHA-1</option>
                    <option>SHA-512</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="hmac-enc" className="mb-1 block text-sm font-medium">Output encoding</label>
                  <select
                    id="hmac-enc"
                    value={encoding}
                    onChange={(e) => setEncoding(e.target.value as HmacEncoding)}
                    className="rounded-md border bg-transparent text-foreground px-3 py-2 text-sm"
                  >
                    <option value="hex">hex</option>
                    <option value="base64">base64</option>
                  </select>
                </div>
              </div>
            </div>

            {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{error}</p>}
            {digest && (
              <div className="mt-4" data-testid="hmac-output">
                <p className="text-sm font-medium">HMAC-{algorithm.replace("-", "")} digest</p>
                <div className="mt-1 flex items-start gap-2">
                  <code className="flex-1 break-all rounded-md border bg-muted/40 px-3 py-2 font-mono text-xs">{digest}</code>
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard.writeText(digest); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                    className="rounded-md border px-2 py-1 text-xs hover:bg-muted shrink-0"
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                {algorithm === "SHA-256" && encoding === "hex" && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    GitHub compares this against the <code>X-Hub-Signature-256: sha256={digest.slice(0, 12)}…</code> header.
                  </p>
                )}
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

export default HmacGenerator;
