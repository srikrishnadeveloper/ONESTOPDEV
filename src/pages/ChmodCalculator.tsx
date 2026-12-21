import React, { useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Lock, Copy, Check } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseOctal, toOctal, toSymbolic, parseSymbolic, type PermissionBits, type PermissionClass } from "@/lib/chmodCore";

const CLASSES: PermissionClass[] = ["owner", "group", "other"];
const KINDS = [
  { key: "r" as const, label: "read" },
  { key: "w" as const, label: "write" },
  { key: "x" as const, label: "execute" },
];
const SPECIAL = [
  { bit: 4, label: "setuid", hint: "run as file owner" },
  { bit: 2, label: "setgid", hint: "run as file group / inherit dir group" },
  { bit: 1, label: "sticky", hint: "only owners delete (shared dirs)" },
];

const DEFAULT_BITS: PermissionBits = {
  owner: { r: true, w: true, x: true },
  group: { r: true, w: false, x: true },
  other: { r: true, w: false, x: true },
};

const ChmodCalculator: React.FC = () => {
  const [bits, setBits] = useState<PermissionBits>(DEFAULT_BITS);
  const [special, setSpecial] = useState(0);
  const [octalInput, setOctalInput] = useState("755");
  const [symbolicInput, setSymbolicInput] = useState("rwxr-xr-x");
  const [octalError, setOctalError] = useState<string | null>(null);
  const [symbolicError, setSymbolicError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const octal = toOctal(bits, special);
  const symbolic = toSymbolic(bits, special);

  const toggle = (cls: PermissionClass, kind: "r" | "w" | "x") => {
    setBits((prev) => ({
      ...prev,
      [cls]: { ...prev[cls], [kind]: !prev[cls][kind] },
    }));
  };

  const applyOctal = (value: string) => {
    setOctalInput(value);
    if (!value.trim()) {
      setOctalError(null);
      return;
    }
    const r = parseOctal(value);
    if ("error" in r) {
      setOctalError(r.error);
    } else {
      setOctalError(null);
      setBits(r.bits);
      setSpecial(r.special);
    }
  };

  const applySymbolic = (value: string) => {
    setSymbolicInput(value);
    if (!value.trim()) {
      setSymbolicError(null);
      return;
    }
    const r = parseSymbolic(value);
    if ("error" in r) {
      setSymbolicError(r.error);
    } else {
      setSymbolicError(null);
      setBits(r.bits);
      setSpecial(r.special);
    }
  };

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(`chmod ${octal} <file>`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable — output remains selectable
    }
  };

  const relatedTools = webTools.filter((t) => ["cron-explainer", "unix-timestamp-converter", "regex-tester"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="chmod-calculator" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Chmod Calculator</h1>
            <p className="text-sm text-muted-foreground">
              Octal, symbolic and checkbox views of unix permissions — including setuid/setgid/sticky.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <fieldset className="min-w-0">
              <legend className="mb-3 text-sm font-medium">Permissions</legend>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[24rem] text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground">
                      <th scope="col" className="pb-2 pr-4 font-medium">Class</th>
                      {KINDS.map((k) => (
                        <th scope="col" key={k.key} className="pb-2 pr-4 font-medium">{k.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CLASSES.map((cls) => (
                      <tr key={cls}>
                        <th scope="row" className="py-1 pr-4 text-left font-medium capitalize">{cls}</th>
                        {KINDS.map((k) => (
                          <td key={k.key} className="py-1 pr-4">
                            <input
                              type="checkbox"
                              checked={bits[cls][k.key]}
                              onChange={() => toggle(cls, k.key)}
                              aria-label={`${cls} ${k.label}`}
                              className="h-4 w-4 accent-primary"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </fieldset>

            <fieldset className="mt-5 min-w-0">
              <legend className="mb-2 text-sm font-medium">Special bits</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {SPECIAL.map((s) => (
                  <label key={s.bit} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={(special & s.bit) !== 0}
                      onChange={() => setSpecial((prev) => (prev & s.bit ? prev - s.bit : prev + s.bit))}
                      className="h-4 w-4 accent-primary"
                    />
                    <span className="font-medium">{s.label}</span>
                    <span className="text-xs text-muted-foreground">{s.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="chmod-octal" className="mb-2 block text-sm font-medium">Octal</Label>
                <input
                  id="chmod-octal"
                  value={octalInput}
                  onChange={(e) => applyOctal(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  spellCheck={false}
                />
                {octalError ? (
                  <p role="alert" className="mt-2 text-sm text-destructive">{octalError}</p>
                ) : (
                  octalInput.trim() !== octal && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      current checkboxes: <span className="font-mono">{octal}</span>
                    </p>
                  )
                )}
              </div>
              <div>
                <Label htmlFor="chmod-symbolic" className="mb-2 block text-sm font-medium">Symbolic</Label>
                <input
                  id="chmod-symbolic"
                  value={symbolicInput}
                  onChange={(e) => applySymbolic(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  spellCheck={false}
                />
                {symbolicError ? (
                  <p role="alert" className="mt-2 text-sm text-destructive">{symbolicError}</p>
                ) : (
                  symbolicInput.trim() !== symbolic && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      current checkboxes: <span className="font-mono">{symbolic}</span>
                    </p>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-md border bg-muted/40 px-4 py-3">
              <code className="font-mono text-sm">chmod {octal} &lt;file&gt;</code>
              <button
                type="button"
                onClick={copyCommand}
                aria-label="Copy chmod command"
                className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "copied" : "copy"}
              </button>
            </div>
          </CardContent>
        </Card>

        <section aria-labelledby="chmod-related">
          <h2 id="chmod-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default ChmodCalculator;
