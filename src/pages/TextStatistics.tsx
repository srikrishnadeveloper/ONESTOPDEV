import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { analyzeText, fleschLabel } from "@/lib/textStatsCore";

const SAMPLE = "Paste or write text here to analyze it.\n\nReading time, word counts and readability estimates update as you type. The readability scores use the Flesch-Kincaid formulas.";

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-md border px-3 py-2">
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className="font-mono text-lg">{value}</div>
  </div>
);

const TextStatistics: React.FC = () => {
  const [input, setInput] = useState(SAMPLE);
  const stats = useMemo(() => analyzeText(input), [input]);

  const fmtTime = (minutes: number): string => {
    if (minutes < 1) return `${Math.round(minutes * 60)}s`;
    const m = Math.floor(minutes);
    const s = Math.round((minutes - m) * 60);
    return `${m}m ${s}s`;
  };

  const relatedTools = webTools.filter((t) =>
    ["text-case-converter", "text-diff", "lorem-ipsum-generator"].includes(t.slug)
  );

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="text-statistics" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Text Statistics</h1>
        <p className="mb-6 text-muted-foreground">
          Counts, reading time and readability estimates. The Flesch-Kincaid scores depend on
          heuristic syllable counting — treat them as approximations, useful for comparing
          drafts rather than absolute measurement.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="ts-input" className="mb-1 block text-sm font-medium">Text</label>
            <textarea
              id="ts-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              <Stat label="words" value={String(stats.words)} />
              <Stat label="characters" value={String(stats.characters)} />
              <Stat label="no spaces" value={String(stats.charactersNoSpaces)} />
              <Stat label="sentences" value={String(stats.sentences)} />
              <Stat label="paragraphs" value={String(stats.paragraphs)} />
              <Stat label="reading time" value={fmtTime(stats.readingTimeMinutes)} />
              <Stat label="speaking time" value={fmtTime(stats.speakingTimeMinutes)} />
              <Stat label="avg word length" value={stats.avgWordLength.toFixed(1)} />
            </div>

            {stats.fleschReadingEase !== null && (
              <div className="mt-4 rounded-md border bg-muted/40 px-4 py-3">
                <h2 className="text-sm font-medium">Readability (heuristic)</h2>
                <div className="mt-1 grid gap-1 text-sm">
                  <p>
                    Flesch Reading Ease: <span className="font-mono">{stats.fleschReadingEase.toFixed(1)}</span>
                    {" "}— {fleschLabel(stats.fleschReadingEase)}
                  </p>
                  <p>
                    Flesch-Kincaid Grade: <span className="font-mono">{stats.fleschKincaidGrade!.toFixed(1)}</span>
                    {" "}— approx. school grade
                  </p>
                  {stats.longestWord && (
                    <p>longest word: <span className="font-mono">{stats.longestWord}</span></p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <section aria-labelledby="ts-related" className="mt-8">
          <h2 id="ts-related" className="mb-3 text-lg font-semibold">Related tools</h2>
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

export default TextStatistics;
