import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseVersion, compareVersions, satisfiesRange, filterSatisfying } from "@/lib/semverCore";

const DEFAULT_VERSIONS = "1.0.0\n1.2.3\n1.2.9\n1.3.0\n2.0.0\n0.2.5\n0.3.0\n1.0.0-alpha\n1.0.0-rc.1";

const SemverTester: React.FC = () => {
  const [range, setRange] = useState("^1.2.0");
  const [listText, setListText] = useState(DEFAULT_VERSIONS);
  const [cmpA, setCmpA] = useState("1.0.0-beta.2");
  const [cmpB, setCmpB] = useState("1.0.0-beta.11");

  const rows = useMemo(() => {
    const versions = listText.split(/\n+/).map(v => v.trim()).filter(Boolean);
    try {
      return { rows: filterSatisfying(versions, range), error: null as string | null };
    } catch (e) {
      return { rows: [], error: (e as Error).message };
    }
  }, [range, listText]);

  const comparison = useMemo(() => {
    try {
      const c = compareVersions(parseVersion(cmpA), parseVersion(cmpB));
      return { text: c === 0 ? `${cmpA} = ${cmpB}` : c < 0 ? `${cmpA} < ${cmpB}` : `${cmpA} > ${cmpB}`, error: null as string | null };
    } catch (e) {
      return { text: "", error: (e as Error).message };
    }
  }, [cmpA, cmpB]);

  const relatedTools = webTools.filter((t) =>
    ["json-formatter", "regex-tester", "cron-explainer"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="semver-range-tester" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Semver Range Tester</h1>
        <p className="mb-6 text-muted-foreground">
          Test which versions satisfy an npm-style range (<code>^</code>, <code>~</code>, wildcards, hyphen{" "}
          ranges, <code>&gt;=</code> chains, <code>||</code>). Backed by the same <code>semver</code> library{" "}
          npm itself uses — including the prerelease-exclusion rule: a version like <code>1.0.0-rc.1</code>{" "}
          only satisfies ranges that name a prerelease in the same version tuple.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="semver-range" className="mb-1 block text-sm font-medium">Range</label>
            <input
              id="semver-range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full max-w-md rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            {rows.error && (
              <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{rows.error}</p>
            )}

            <label htmlFor="semver-versions" className="mb-1 mt-4 block text-sm font-medium">Versions (one per line)</label>
            <textarea
              id="semver-versions"
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              rows={6}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            {!rows.error && rows.rows.length > 0 && (
              <ul className="mt-4 divide-y rounded-md border" data-testid="semver-results">
                {rows.rows.map((r) => (
                  <li key={r.version} className="flex items-center justify-between px-3 py-1.5 text-sm">
                    <code>{r.version}</code>
                    <span className={r.satisfies ? "font-medium text-green-700 dark:text-green-400" : "text-muted-foreground"}>
                      {r.satisfies ? "satisfies" : "no"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardContent className="pt-6">
            <h2 className="mb-3 text-lg font-semibold">Compare two versions</h2>
            <div className="flex flex-wrap items-center gap-3">
              <input
                aria-label="First version"
                value={cmpA}
                onChange={(e) => setCmpA(e.target.value)}
                className="w-44 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                spellCheck={false}
              />
              <span className="text-muted-foreground">vs</span>
              <input
                aria-label="Second version"
                value={cmpB}
                onChange={(e) => setCmpB(e.target.value)}
                className="w-44 rounded-md border bg-background px-3 py-2 font-mono text-sm"
                spellCheck={false}
              />
            </div>
            {comparison.error && (
              <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">{comparison.error}</p>
            )}
            {comparison.text && (
              <p className="mt-3 font-mono text-sm" data-testid="semver-comparison">{comparison.text}</p>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {relatedTools.map((tool) => (
            <WebToolCard key={tool.id} {...tool} />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default SemverTester;
