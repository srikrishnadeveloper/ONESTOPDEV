import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeString, totalUtf8Bytes, formatBytes, formatBinary } from "@/lib/utf8Core";

const Utf8Inspector: React.FC = () => {
  const [input, setInput] = useState("Aéह😀");
  const analysis = useMemo(() => analyzeString(input), [input]);
  const bytes = useMemo(() => totalUtf8Bytes(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["invisible-character-inspector", "html-entity-encoder", "text-statistics"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="utf8-inspector" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">UTF-8 / Unicode Inspector</h1>
        <p className="mb-6 text-muted-foreground">
          See exactly how text encodes: code points, UTF-8 bytes (hex and binary), and UTF-16 units.
          Emoji and other astral characters count as one code point even though they occupy two UTF-16 units.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="utf8-input" className="mb-1 block text-sm font-medium">Text to inspect</label>
            <textarea
              id="utf8-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-lg"
            />
            <p className="mt-2 text-sm text-muted-foreground">
              {analysis.length} code point{analysis.length === 1 ? "" : "s"} · {bytes} UTF-8 byte{bytes === 1 ? "" : "s"}
            </p>

            {analysis.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2 pr-3 font-medium">Char</th>
                      <th className="py-2 pr-3 font-medium">Code point</th>
                      <th className="py-2 pr-3 font-medium">UTF-8 bytes</th>
                      <th className="py-2 pr-3 font-medium">Binary</th>
                      <th className="py-2 font-medium">UTF-16 units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.map((info, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2 pr-3 text-lg">{info.char === " " ? "␣" : info.char}</td>
                        <td className="py-2 pr-3 font-mono">{info.codePointHex}</td>
                        <td className="py-2 pr-3 font-mono">{formatBytes(info.utf8Bytes)}</td>
                        <td className="py-2 pr-3 font-mono text-xs">{formatBinary(info.utf8Bytes)}</td>
                        <td className="py-2 font-mono text-xs">
                          {info.utf16Units.map(u => "U+" + u.toString(16).toUpperCase().padStart(4, "0")).join(" ")}
                          {info.isAstral && <span className="ml-1 text-muted-foreground">(surrogate pair)</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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

export default Utf8Inspector;
