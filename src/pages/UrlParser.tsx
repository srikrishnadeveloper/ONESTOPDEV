import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseUrl } from "@/lib/urlParseCore";

const SAMPLE = "https://user@example.com:8443/path/to/page?a=1&a=2&empty=#section";

const Row: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono = true }) => (
  <tr className="border-b last:border-0">
    <th scope="row" className="px-3 py-2 text-left font-medium text-muted-foreground">{label}</th>
    <td className={`px-3 py-2 ${mono ? "font-mono" : ""} break-all`}>{value || <span className="text-muted-foreground">—</span>}</td>
  </tr>
);

const UrlParser: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const result = useMemo(() => parseUrl(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["url-encoder-decoder", "jwt-decoder", "api-request-tester"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="url-parser" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">URL Parser</h1>
        <p className="mb-6 text-muted-foreground">
          Decompose a URL into its components — credentials, port, path segments, every
          query parameter, and the fragment. Duplicate query keys are flagged: they are a
          classic source of debugging confusion since different servers resolve them differently.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="up-input" className="mb-1 block text-sm font-medium">URL</label>
            <input
              id="up-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
            />

            {"error" in result ? (
              input.trim() ? (
                <p role="alert" className="mt-3 text-sm text-destructive">{result.error}</p>
              ) : null
            ) : (
              <>
                <div className="mt-4 overflow-x-auto rounded-md border">
                  <table className="w-full text-sm">
                    <tbody>
                      <Row label="protocol" value={result.protocol} />
                      <Row label="origin" value={result.origin} />
                      <Row label="username" value={result.username} />
                      <Row label="password" value={result.password} />
                      <Row label="hostname" value={result.hostname + (result.isIdn ? "  (punycode IDN)" : "")} />
                      <Row label="port" value={result.port} />
                      <Row label="pathname" value={result.pathname} />
                      <Row label="fragment" value={result.hash} />
                    </tbody>
                  </table>
                </div>

                {result.params.length > 0 && (
                  <>
                    <h2 className="mb-2 mt-6 text-sm font-medium">
                      Query parameters
                      {result.duplicateKeys.length > 0 && (
                        <span role="status" className="ml-2 text-amber-700 dark:text-amber-400">
                          — duplicate keys: {result.duplicateKeys.join(", ")}
                        </span>
                      )}
                    </h2>
                    <div className="overflow-x-auto rounded-md border">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-muted/50 text-left">
                            <th className="px-3 py-2 font-medium">key</th>
                            <th className="px-3 py-2 font-medium">value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.params.map((p, i) => (
                            <tr key={i} className="border-b last:border-0">
                              <td className="px-3 py-2 font-mono">{p.key}</td>
                              <td className="break-all px-3 py-2 font-mono">{p.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="up-related" className="mt-8">
          <h2 id="up-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default UrlParser;
