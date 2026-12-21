import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseDotenv } from "@/lib/dotenvCore";

const SAMPLE = `# database
DATABASE_URL="postgres://localhost:5432/mydb"
export API_KEY=abc123 # rotate quarterly
DEBUG=true
EMPTY_VALUE=
BARE_KEY`;

const DotenvParser: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const result = useMemo(() => parseDotenv(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["yaml-json-converter", "json-formatter", "invisible-char-inspector"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="dotenv-parser" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">.env Parser</h1>
        <p className="mb-6 text-muted-foreground">
          Parse and lint dotenv files with dotenv reference semantics (v18 default parser): quoting rules,
          escapes, colon syntax, multiline values. Diagnostics the library won't give you:
          duplicate keys, dropped bare keys, silently-discarded invalid lines.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="env-input" className="mb-1 block text-sm font-medium">.env content</label>
            <textarea
              id="env-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {result.errors.length > 0 && (
              <div className="mt-3" data-testid="env-errors">
                {result.errors.map((e, i) => (
                  <p key={i} role="alert" className="text-sm text-red-700 dark:text-red-400">
                    Line {e.line}: {e.issue}
                  </p>
                ))}
              </div>
            )}
            {result.droppedBareKeys.length > 0 && (
              <p role="status" className="mt-2 text-sm text-amber-700 dark:text-amber-400" data-testid="env-dropped">
                Bare keys dropped by real dotenv: {result.droppedBareKeys.join(", ")} — they will NOT be set.
              </p>
            )}
            {result.duplicateKeys.length > 0 && (
              <p role="status" className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                Duplicate keys: {result.duplicateKeys.join(", ")} — last definition wins.
              </p>
            )}

            <div className="mt-4 overflow-x-auto" tabIndex={0}>
              <table className="w-full text-sm" data-testid="env-results">
                <thead>
                  <tr className="border-b text-left">
                    <th className="py-1.5 pr-3 font-medium">Line</th>
                    <th className="py-1.5 pr-3 font-medium">Key</th>
                    <th className="py-1.5 font-medium">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {result.entries.map((e, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-1.5 pr-3 font-mono text-xs text-muted-foreground">{e.line}</td>
                      <td className="py-1.5 pr-3 font-mono text-xs">{e.key}</td>
                      <td className="py-1.5 font-mono text-xs">
                        {e.quoted === "double" ? `"${e.value}"` : e.quoted === "single" ? `'${e.value}'` : e.quoted === "backtick" ? `\`${e.value}\`` : e.value || <span className="text-muted-foreground">(empty)</span>}
                        {e.issue && <span className="ml-2 text-amber-700 dark:text-amber-400" title={e.issue}>⚠</span>}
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

export default DotenvParser;
