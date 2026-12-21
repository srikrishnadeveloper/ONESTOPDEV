import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { testRobots, listUserAgents } from "@/lib/robotsCore";

const EXAMPLE_ROBOTS = `User-agent: *
Disallow: /admin
Disallow: /private/
Allow: /private/public
Crawl-delay: 10

User-agent: Googlebot
Disallow: /tmp

Sitemap: https://example.com/sitemap.xml`;

const RobotsTxtTester: React.FC = () => {
  const [robotsTxt, setRobotsTxt] = useState(EXAMPLE_ROBOTS);
  const [url, setUrl] = useState("https://example.com/admin/panel");
  const [agent, setAgent] = useState("Googlebot");

  const result = useMemo(() => testRobots(robotsTxt, url, agent), [robotsTxt, url, agent]);
  const agents = useMemo(() => listUserAgents(robotsTxt), [robotsTxt]);

  const relatedTools = webTools.filter((t) =>
    ["seo-analyzer", "url-parser", "meta-tag-generator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="robots-txt-tester" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">robots.txt Tester</h1>
        <p className="mb-6 text-muted-foreground">
          Test whether a URL is blocked for a crawler using correct RFC 9309 matching:
          longest-match precedence, and the classic trap — a specific user-agent group
          replaces the wildcard group entirely.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="robots-input" className="mb-1 block text-sm font-medium">robots.txt content</label>
            <textarea
              id="robots-input"
              value={robotsTxt}
              onChange={(e) => setRobotsTxt(e.target.value)}
              rows={9}
              className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="robots-url" className="mb-1 block text-sm font-medium">URL to test</label>
                <input
                  id="robots-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/page"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <div>
                <label htmlFor="robots-agent" className="mb-1 block text-sm font-medium">User-agent</label>
                <input
                  id="robots-agent"
                  value={agent}
                  onChange={(e) => setAgent(e.target.value)}
                  placeholder="Googlebot"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                />
                {agents.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {agents.map((a) => (
                      <button key={a} type="button" onClick={() => setAgent(a)}
                        className="rounded-md border px-2 py-0.5 font-mono text-xs hover:bg-muted">
                        {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.allowed !== undefined && (
              <div className="mt-4" data-testid="robots-output">
                <p
                  className={`inline-block rounded-md border px-3 py-2 text-sm font-semibold ${
                    result.allowed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
                  }`}
                  data-testid="robots-verdict"
                >
                  {result.allowed ? "Allowed" : "Blocked"} for {agent || "*"}
                </p>
                {(result.crawlDelay !== undefined || (result.sitemaps && result.sitemaps.length > 0)) && (
                  <div className="mt-3 space-y-1 text-sm">
                    {result.crawlDelay !== undefined && (
                      <p><span className="font-medium">Crawl-delay:</span> {result.crawlDelay}s</p>
                    )}
                    {result.sitemaps && result.sitemaps.length > 0 && (
                      <p><span className="font-medium">Sitemaps:</span> {result.sitemaps.join(", ")}</p>
                    )}
                  </div>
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

export default RobotsTxtTester;
