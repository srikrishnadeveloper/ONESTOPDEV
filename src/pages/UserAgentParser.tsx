import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseUserAgent } from "@/lib/uaCore";

const EXAMPLES: [string, string][] = [
  ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36", "Chrome/Windows"],
  ["Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1", "Safari/iPhone"],
  ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Googlebot"],
];

const UserAgentParser: React.FC = () => {
  const [ua, setUa] = useState("");
  const result = useMemo(() => parseUserAgent(ua), [ua]);

  const relatedTools = webTools.filter((t) =>
    ["http-status-codes", "api-request-tester", "url-parser"].includes(t.slug)
  );

  const rows: [string, string | undefined][] = [
    ["Browser", result.browser && result.browserVersion ? `${result.browser} ${result.browserVersion}` : result.browser],
    ["Engine", result.engine],
    ["OS", result.os && result.osVersion ? `${result.os} ${result.osVersion}` : result.os],
    ["Device type", result.device],
    ["Device", result.deviceVendor && result.deviceModel ? `${result.deviceVendor} ${result.deviceModel}` : undefined],
    ["CPU architecture", result.cpu],
    ["Bot", result.bot ? "yes — crawler UA detected" : undefined],
  ];

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="user-agent-parser" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">User-Agent Parser</h1>
        <p className="mb-6 text-muted-foreground">
          Break a User-Agent string into browser, engine, OS, and device over the
          continuously-updated ua-parser-js database. Unknowns are reported as unknown — never guessed.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="ua-input" className="mb-1 block text-sm font-medium">User-Agent string</label>
            <textarea
              id="ua-input"
              value={ua}
              onChange={(e) => setUa(e.target.value)}
              placeholder="Paste a User-Agent header…"
              rows={3}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-xs"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => setUa(navigator.userAgent)}
                className="rounded-md border px-2 py-1 text-xs hover:bg-muted">
                Use my browser's UA
              </button>
              {EXAMPLES.map(([sample, label]) => (
                <button key={label} type="button" onClick={() => setUa(sample)}
                  className="rounded-md border px-2 py-1 text-xs hover:bg-muted">
                  {label}
                </button>
              ))}
            </div>

            {result.empty ? null : ua.trim() ? (
              <div className="mt-4" data-testid="ua-output">
                <table className="w-full text-sm">
                  <tbody>
                    {rows.map(([label, value]) => (
                      <tr key={label} className="border-b last:border-0">
                        <th scope="row" className="py-1.5 pr-4 text-left font-medium text-muted-foreground w-36">{label}</th>
                        <td className="py-1.5">{value ?? <span className="text-muted-foreground">unknown</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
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

export default UserAgentParser;
