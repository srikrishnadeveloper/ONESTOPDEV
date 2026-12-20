import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, AlertTriangle, CalendarClock } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { describeCron, nextRuns, type CronDescription } from "@/lib/cronCore";

const EXAMPLES = [
  { expr: "0 9 * * mon-fri", note: "weekday mornings" },
  { expr: "*/15 * * * *", note: "every quarter hour" },
  { expr: "30 3 1 * *", note: "monthly, first day at 03:30" },
];

const CronExplainer: React.FC = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<CronDescription | null>(null);
  const [upcoming, setUpcoming] = useState<Date[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!input.trim()) {
      setResult(null);
      setUpcoming([]);
      setError(null);
      return;
    }
    try {
      setResult(describeCron(input));
      setUpcoming(nextRuns(input, 5));
      setError(null);
    } catch (err) {
      setResult(null);
      setUpcoming([]);
      setError(err instanceof Error ? err.message : "Could not parse this expression");
    }
  }, [input]);

  const relatedTools = webTools.filter((t) => ["regex-tester", "json-formatter", "jwt-decoder"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="cron-explainer" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Clock className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Cron Expression Explainer</h1>
            <p className="text-sm text-muted-foreground">
              Understand what a standard 5-field cron schedule means — and when it fires next.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Label htmlFor="cron-input" className="mb-2 block text-sm font-medium">
              Cron expression (minute hour day-of-month month day-of-week)
            </Label>
            <Input
              id="cron-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="0 9 * * mon-fri"
              className="font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.expr}
                  type="button"
                  onClick={() => setInput(ex.expr)}
                  className="rounded-md border px-2 py-1 font-mono text-xs text-muted-foreground hover:bg-muted"
                >
                  {ex.expr} <span className="font-sans">— {ex.note}</span>
                </button>
              ))}
            </div>
            {error && (
              <div aria-live="polite" className="mt-3 flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {result && (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-2 text-lg font-medium">What it means</h2>
                <p className="text-base">{result.summary}</p>
                <div className="mt-4 divide-y">
                  {result.fields.map((f) => (
                    <div key={f.field} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="font-mono text-sm font-medium sm:w-32 sm:shrink-0">{f.raw}</span>
                      <span className="text-xs uppercase tracking-wide text-muted-foreground sm:w-28 sm:shrink-0">{f.field}</span>
                      <span className="text-sm text-muted-foreground">{f.explanation}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-3 flex items-center gap-2 text-lg font-medium">
                  <CalendarClock className="h-5 w-5" aria-hidden="true" />
                  Next five fire times (UTC)
                </h2>
                {upcoming.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No fire times found within the next year.</p>
                ) : (
                  <ol className="space-y-1.5">
                    {upcoming.map((d) => (
                      <li key={d.toISOString()} className="font-mono text-sm">
                        {d.toISOString().replace('T', ' ').replace('.000Z', ' UTC')}
                      </li>
                    ))}
                  </ol>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Times are UTC — cron schedules usually run in the server's local or configured timezone.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {relatedTools.length > 0 && (
          <div className="mt-12">
            <h2 className="mb-4 text-lg font-medium">Related tools</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((tool) => (
                <WebToolCard key={tool.id} name={tool.name} description={tool.description} tags={tool.tags} slug={tool.slug} icon={tool.icon} url={tool.url} />
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default CronExplainer;
