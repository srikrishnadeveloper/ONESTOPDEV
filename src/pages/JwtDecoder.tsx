import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { KeyRound, AlertTriangle, ShieldAlert, Clock, CheckCircle2, XCircle } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { decodeJwt, type JwtDecodeResult } from "@/lib/jwtCore";

const EXAMPLE_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEyMzQiLCJuYW1lIjoiRXhhbXBsZSBVc2VyIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE4MDAwMDAwMDB9.example-signature";

const JwtDecoder: React.FC = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<JwtDecodeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!input.trim()) {
      setResult(null);
      setError(null);
      return;
    }
    try {
      setResult(decodeJwt(input));
      setError(null);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Could not decode this token");
    }
  }, [input]);

  const relatedTools = webTools.filter((t) => ["json-formatter", "base64-encoder-decoder", "regex-tester"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="jwt-decoder" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <KeyRound className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">JWT Decoder</h1>
            <p className="text-sm text-muted-foreground">
              Inspect the header, payload and claims of a JSON Web Token — entirely in your browser.
            </p>
          </div>
        </div>

        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Decoding is not verification — anyone can edit a token's payload. This tool never sends
            your token anywhere, but never paste production tokens into any website you don't control,
            and never treat a decoded payload as proof of identity without signature verification.
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Label htmlFor="jwt-input" className="mb-2 block text-sm font-medium">
              Paste a JWT
            </Label>
            <Textarea
              id="jwt-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="eyJhbGciOi…"
              className="min-h-[100px] font-mono text-sm"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setInput(EXAMPLE_TOKEN)}
              className="-my-1 mt-2 py-1 text-sm text-primary hover:underline"
            >
              Try an example token
            </button>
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
                <h2 className="mb-3 text-lg font-medium">Header</h2>
                <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm">
                  {JSON.stringify(result.header, null, 2)}
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-3 text-lg font-medium">Claims</h2>
                {result.claims.length === 0 ? (
                  <p className="text-sm text-muted-foreground">The payload carries no claims.</p>
                ) : (
                  <div className="divide-y">
                    {result.claims.map((claim) => (
                      <div key={claim.key} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                        <div className="flex items-center gap-2 sm:w-56 sm:shrink-0">
                          {claim.temporalState === 'expired' && (
                            <XCircle className="h-4 w-4 text-red-500" aria-label="expired" />
                          )}
                          {claim.temporalState === 'valid' && claim.key in { exp: 1, nbf: 1, iat: 1 } && (
                            <CheckCircle2 className="h-4 w-4 text-green-500" aria-hidden="true" />
                          )}
                          {claim.temporalState === 'future' && (
                            <Clock className="h-4 w-4 text-amber-500" aria-label="not yet valid" />
                          )}
                          <span className="font-mono text-sm font-medium">{claim.key}</span>
                          <span className="text-xs text-muted-foreground">{claim.label}</span>
                        </div>
                        <span className="break-all font-mono text-sm text-muted-foreground">{claim.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-3 text-lg font-medium">Payload</h2>
                <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm">
                  {JSON.stringify(result.payload, null, 2)}
                </pre>
                <p className="mt-3 text-xs text-muted-foreground">
                  Signature segment present ({result.signature.length} characters) — not verified.
                </p>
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

export default JwtDecoder;
