import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { toAscii, toUnicode } from "@/lib/punycodeCore";

const PunycodeConverter: React.FC = () => {
  const [input, setInput] = useState("münchen.de");
  const ascii = useMemo(() => toAscii(input), [input]);
  const unicode = useMemo(() => toUnicode(input), [input]);
  // show whichever direction is meaningful: if input contains xn-- or pure ascii, show unicode conversion
  const showAscii = !/^([a-z0-9-]+\.)*[a-z0-9-]+$/.test(input.trim().toLowerCase()) || !input.includes("xn--");

  const relatedTools = webTools.filter((t) =>
    ["url-parser", "url-encoder-decoder", "unicode-normalization-inspector"].includes(t.slug)
  );

  const active = input.includes("xn--") ? unicode : ascii;

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="punycode-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Punycode / IDN Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert internationalized domain names to their ASCII-compatible encoding (xn-- prefix)
          and back, using the RFC 3492 reference implementation. Per-label breakdown included.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="puny-input" className="mb-1 block text-sm font-medium">Domain name</label>
            <input
              id="puny-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="münchen.de or xn--mnchen-3ya.de"
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {["münchen.de", "xn--mnchen-3ya.de", "日本語.jp", "bücher.example"].map((ex) => (
                <button key={ex} type="button" onClick={() => setInput(ex)}
                  className="rounded-md border px-2 py-1 font-mono text-xs hover:bg-muted">
                  {ex}
                </button>
              ))}
            </div>

            {active.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{active.error}</p>
            )}
            {active.output && (
              <div className="mt-4" data-testid="puny-output">
                <p className="text-sm font-medium">{input.includes("xn--") ? "Unicode form" : "ASCII (punycode) form"}</p>
                <p className="mt-1 rounded-md border bg-muted/40 px-3 py-2 font-mono text-sm" data-testid="puny-result">
                  {active.output}
                </p>
                {active.labels && active.labels.length > 1 && (
                  <table className="mt-3 w-full text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="py-1 pr-3 font-medium">Label</th>
                        <th className="py-1 font-medium">Converted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {active.labels.map((l, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-1 pr-3 font-mono text-xs">{l.input}</td>
                          <td className="py-1 font-mono text-xs">{l.output}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
            {showAscii && unicode.output && unicode.output !== input && (
              <p className="mt-2 text-sm text-muted-foreground">
                Round-trip check: {unicode.output}
              </p>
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

export default PunycodeConverter;
