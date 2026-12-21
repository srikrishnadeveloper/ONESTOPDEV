import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { nextCronRuns } from "@/lib/cronNextCore";

const EXAMPLES: [string, string][] = [
  ["0 9 * * 1-5", "Weekdays 9am"],
  ["*/15 * * * *", "Every 15 min"],
  ["0 0 1 * *", "Monthly midnight"],
  ["30 3 * * 0", "Sundays 3:30am"],
];

const CronNextRuns: React.FC = () => {
  const [expression, setExpression] = useState("0 9 * * 1-5");
  const [timezone, setTimezone] = useState("");
  const result = useMemo(() => nextCronRuns(expression, 5, timezone || undefined), [expression, timezone]);

  const relatedTools = webTools.filter((t) =>
    ["cron-explainer", "unix-timestamp-converter", "text-statistics"].includes(t.slug)
  );

  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="cron-next-runs" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Cron Next Runs</h1>
        <p className="mb-6 text-muted-foreground">
          When does a cron expression actually fire next? Timezone-correct calculation
          over the croner library — defaults to your browser's local timezone.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cron-input" className="mb-1 block text-sm font-medium">Cron expression</label>
                <input
                  id="cron-input"
                  value={expression}
                  onChange={(e) => setExpression(e.target.value)}
                  placeholder="0 9 * * 1-5"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                />
              </div>
              <div>
                <label htmlFor="cron-tz" className="mb-1 block text-sm font-medium">
                  Timezone <span className="font-normal text-muted-foreground">(empty = your local: {localTz})</span>
                </label>
                <input
                  id="cron-tz"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="Asia/Kolkata"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                />
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map(([expr, label]) => (
                <button key={expr} type="button" onClick={() => setExpression(expr)}
                  className="rounded-md border px-2 py-1 text-xs hover:bg-muted">
                  {label}
                </button>
              ))}
            </div>

            {result.error && (
              <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>
            )}
            {result.runs && (
              <div className="mt-4" data-testid="cron-output">
                <p className="text-sm font-medium">
                  Next {result.runs.length} runs{result.timezoneUsed ? ` in ${result.timezoneUsed}` : ` (your local time)`}
                </p>
                <ol className="mt-2 space-y-1">
                  {result.runs.map((iso, i) => (
                    <li key={i} className="rounded-md border bg-muted/40 px-3 py-1.5 font-mono text-xs">
                      {new Date(iso).toLocaleString(undefined, {
                        weekday: "short", year: "numeric", month: "short", day: "numeric",
                        hour: "2-digit", minute: "2-digit", timeZoneName: "short",
                        ...(result.timezoneUsed ? { timeZone: result.timezoneUsed } : {}),
                      })}
                      <span className="ml-2 text-muted-foreground">{iso.slice(0, 16)}Z</span>
                    </li>
                  ))}
                </ol>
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

export default CronNextRuns;
