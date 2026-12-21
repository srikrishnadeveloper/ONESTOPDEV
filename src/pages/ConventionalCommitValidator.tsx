import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeCommit } from "@/lib/conventionalCommitCore";

const EXAMPLES = [
  "feat(auth): add oauth login",
  "fix: correct timezone offset",
  "feat!: drop support for node 14",
  "docs(readme): update install steps",
  "feat(api)!: change response format\n\nBREAKING CHANGE: the data field is now nested",
];

const ConventionalCommitValidator: React.FC = () => {
  const [input, setInput] = useState("feat(auth): add oauth login");
  const analysis = useMemo(() => analyzeCommit(input), [input]);

  const relatedTools = webTools.filter((t) =>
    ["semver-range-tester", "regex-tester", "text-diff"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="conventional-commit-validator" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Conventional Commit Validator</h1>
        <p className="mb-6 text-muted-foreground">
          Validate commit messages against the{" "}
          <a href="https://www.conventionalcommits.org" className="underline" target="_blank" rel="noreferrer">
            Conventional Commits 1.0.0
          </a>{" "}
          format. Errors break validation; style deviations are honest warnings, not failures.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="cc-input" className="mb-1 block text-sm font-medium">Commit message</label>
            <textarea
              id="cc-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              className="w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />

            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setInput(ex)}
                  className="rounded-md border px-2.5 py-1 font-mono text-xs hover:bg-muted"
                >
                  {ex.split("\n")[0].slice(0, 36)}
                </button>
              ))}
            </div>

            <div
              className={`mt-4 rounded-md border px-3 py-2 text-sm font-medium ${
                analysis.valid
                  ? "border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
                  : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
              }`}
              data-testid="cc-verdict"
            >
              {analysis.valid ? "Valid conventional commit" : "Not a valid conventional commit"}
            </div>

            {analysis.errors.map((e, i) => (
              <p key={i} role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{e}</p>
            ))}
            {analysis.warnings.map((w, i) => (
              <p key={i} role="status" className="mt-2 text-sm text-amber-600 dark:text-amber-400">{w}</p>
            ))}

            {analysis.valid && analysis.type && (
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                <div><dt className="text-muted-foreground">type</dt><dd className="font-mono">{analysis.type}</dd></div>
                <div><dt className="text-muted-foreground">scope</dt><dd className="font-mono">{analysis.scope ?? "—"}</dd></div>
                <div><dt className="text-muted-foreground">breaking</dt><dd className="font-mono">{analysis.breaking ? "yes" : "no"}</dd></div>
                <div><dt className="text-muted-foreground">description</dt><dd className="font-mono">{analysis.description}</dd></div>
              </dl>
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

export default ConventionalCommitValidator;
