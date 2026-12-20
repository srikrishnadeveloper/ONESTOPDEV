import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { KeyRound, Copy, Check, RefreshCw } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import {
  generatePassword, validateOptions, entropyBits, strengthLabel,
  DEFAULT_OPTIONS, MIN_LENGTH, MAX_LENGTH, type PasswordOptions,
} from "@/lib/passwordCore";

const SET_LABELS: Array<{ key: keyof Omit<PasswordOptions, "length">; label: string; sample: string }> = [
  { key: "uppercase", label: "Uppercase", sample: "A-Z" },
  { key: "lowercase", label: "Lowercase", sample: "a-z" },
  { key: "digits", label: "Digits", sample: "0-9" },
  { key: "symbols", label: "Symbols", sample: "!@#…" },
];

const PasswordGenerator: React.FC = () => {
  const [opts, setOpts] = useState<PasswordOptions>(DEFAULT_OPTIONS);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const regenerate = (o: PasswordOptions) => {
    if (validateOptions(o)) {
      setPassword("");
      return;
    }
    setPassword(generatePassword(o));
  };

  useEffect(() => {
    regenerate(opts);
  }, [opts]);

  const error = validateOptions(opts);
  const bits = entropyBits(opts);
  const strength = strengthLabel(bits);

  const copy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — the password remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["hash-generator", "uuid-generator", "jwt-decoder"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="password-generator" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <KeyRound className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Password Generator</h1>
            <p className="text-sm text-muted-foreground">
              Cryptographically secure generation with crypto.getRandomValues — nothing is stored or transmitted.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <output
                aria-label="Generated password"
                className="min-h-[2.75rem] flex-1 select-all break-all rounded-md border border-input bg-muted/40 px-3 py-2 font-mono text-lg"
              >
                {password}
              </output>
              <button
                type="button"
                onClick={() => regenerate(opts)}
                className="rounded-md border p-3 hover:bg-muted"
                aria-label="Generate a new password"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={copy}
                className="rounded-md border p-3 hover:bg-muted"
                aria-label="Copy password to clipboard"
              >
                {copied ? <Check className="h-4 w-4 text-green-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            {!error && (
              <p className="mt-2 text-xs text-muted-foreground" role="status">
                entropy ≈ {Math.round(bits)} bits — {strength.label}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <Label htmlFor="pw-length" className="text-sm font-medium">Length</Label>
                <span className="font-mono text-sm" aria-hidden="true">{opts.length}</span>
              </div>
              <input
                id="pw-length"
                type="range"
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                value={opts.length}
                onChange={(e) => setOpts((o) => ({ ...o, length: Number(e.target.value) }))}
                className="w-full accent-primary"
                aria-valuetext={`${opts.length} characters`}
              />
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Character sets</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SET_LABELS.map(({ key, label, sample }) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted/60">
                    <input
                      type="checkbox"
                      checked={opts[key]}
                      onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
                      className="accent-primary"
                    />
                    <span>{label}</span>
                    <span className="ml-auto font-mono text-xs text-muted-foreground" aria-hidden="true">{sample}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>
            )}

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Randomness comes from crypto.getRandomValues with rejection sampling to avoid modulo bias —
              never Math.random, which is predictable. Generation is entirely local: no network calls, no
              storage. Length adds more entropy than exotic symbols — the bit estimate above shows the math.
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

export default PasswordGenerator;
