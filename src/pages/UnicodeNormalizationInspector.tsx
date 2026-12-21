import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeNormalization } from "@/lib/unicodeNormCore";

const EXAMPLES: [string, string][] = [
  ["é (combining)", "é"],
  ["ﬁ ligature", "ﬁ"],
  ["한 Hangul", "한"],
  ["x² superscript", "x²"],
];

const UnicodeNormalizationInspector: React.FC = () => {
  const [input, setInput] = useState("é");
  const analysis = useMemo(() => analyzeNormalization(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["utf8-inspector", "invisible-char-inspector", "text-statistics"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="unicode-normalization-inspector" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Unicode Normalization Inspector</h1>
        <p className="mb-6 text-muted-foreground">
          Compare NFC, NFD, NFKC, and NFKD forms with exact codepoint breakdowns. Two strings can look
          identical yet differ in bytes — the classic source of "why doesn't this string match" bugs.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="uni-input" className="mb-1 block text-sm font-medium">Text to inspect</label>
            <input
              id="uni-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-lg"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map(([label, text]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setInput(text)}
                  className="rounded-md border px-2.5 py-1 text-xs hover:bg-muted"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4 text-sm" data-testid="uni-summary">
              <p>
                Input: <span className="font-mono">{analysis.inputCodepointCount}</span> codepoints,{" "}
                <span className="font-mono">{analysis.inputUtf16Length}</span> UTF-16 units
                {analysis.differsInUtf16Length && (
                  <span className="text-amber-700 dark:text-amber-400"> — contains astral characters</span>
                )}
              </p>
              <p className="mt-1">
                Already normalized in:{" "}
                <span className="font-mono" data-testid="uni-normalized-in">
                  {analysis.alreadyNormalizedIn.length ? analysis.alreadyNormalizedIn.join(", ") : "none"}
                </span>
              </p>
            </div>

            <div className="mt-4 overflow-x-auto" tabIndex={0}>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-1.5 pr-3 font-medium">Form</th>
                    <th className="py-1.5 pr-3 font-medium">Result</th>
                    <th className="py-1.5 pr-3 font-medium">Codepoints</th>
                    <th className="py-1.5 font-medium">vs input</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.forms.map((f) => (
                    <tr key={f.form} className="border-b last:border-0" data-testid={`uni-row-${f.form}`}>
                      <td className="py-1.5 pr-3 font-mono">{f.form}</td>
                      <td className="py-1.5 pr-3 font-mono">{f.text}</td>
                      <td className="py-1.5 pr-3 font-mono text-xs">
                        {f.codepoints.map((c) => c.hex).join(" ")}
                      </td>
                      <td className="py-1.5">
                        {f.differsFromInput ? (
                          <span className="text-amber-700 dark:text-amber-400">differs</span>
                        ) : (
                          <span className="text-green-700 dark:text-green-400">identical</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

export default UnicodeNormalizationInspector;
