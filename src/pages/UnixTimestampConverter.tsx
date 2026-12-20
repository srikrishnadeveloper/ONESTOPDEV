import React, { useState, useEffect } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TimerReset, AlertTriangle, ArrowLeftRight } from "lucide-react";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import {
  parseUnixTimestamp,
  dateToTimestamp,
  type TimestampInterpretation,
  type DateToTimestamp,
} from "@/lib/timestampCore";

const EXAMPLES = [
  { value: "1735689600", note: "2025 new year, seconds" },
  { value: "1735689600000", note: "same moment, milliseconds" },
  { value: "0", note: "the epoch itself" },
];

const UnixTimestampConverter: React.FC = () => {
  const [tsInput, setTsInput] = useState("");
  const [tsResult, setTsResult] = useState<TimestampInterpretation | null>(null);
  const [tsError, setTsError] = useState<string | null>(null);

  const [dateInput, setDateInput] = useState("");
  const [dateResult, setDateResult] = useState<DateToTimestamp | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!tsInput.trim()) {
      setTsResult(null);
      setTsError(null);
      return;
    }
    try {
      setTsResult(parseUnixTimestamp(tsInput, new Date()));
      setTsError(null);
    } catch (err) {
      setTsResult(null);
      setTsError(err instanceof Error ? err.message : "Could not interpret this value");
    }
  }, [tsInput]);

  useEffect(() => {
    if (!dateInput.trim()) {
      setDateResult(null);
      setDateError(null);
      return;
    }
    try {
      setDateResult(dateToTimestamp(dateInput, new Date()));
      setDateError(null);
    } catch (err) {
      setDateResult(null);
      setDateError(err instanceof Error ? err.message : "Could not parse this date");
    }
  }, [dateInput]);

  const relatedTools = webTools.filter((t) => ["cron-explainer", "jwt-decoder", "json-formatter"].includes(t.slug));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="unix-timestamp-converter" />
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <TimerReset className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Unix Timestamp Converter</h1>
            <p className="text-sm text-muted-foreground">
              Convert between unix timestamps and human dates — entirely in your browser.
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 font-mono text-sm">
              <div>
                <span className="text-muted-foreground">right now (seconds): </span>
                <span className="font-semibold">{Math.floor(now.getTime() / 1000)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">milliseconds: </span>
                <span className="font-semibold">{now.getTime()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardContent className="pt-6">
            <Label htmlFor="ts-input" className="mb-2 block text-sm font-medium">
              Timestamp → date
            </Label>
            <Input
              id="ts-input"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="1735689600 or 1735689600000"
              className="font-mono text-sm"
              spellCheck={false}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.value}
                  type="button"
                  onClick={() => setTsInput(ex.value)}
                  className="-my-1 rounded-md border px-2 py-1 font-mono text-xs text-muted-foreground hover:bg-muted"
                  title={ex.note}
                >
                  {ex.value}
                </button>
              ))}
            </div>

            {tsError && (
              <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                {tsError}
              </p>
            )}

            {tsResult && (
              <div className="mt-4 space-y-2 rounded-md border bg-muted/40 p-4 text-sm">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[8rem_1fr]">
                  <span className="text-muted-foreground">UTC</span>
                  <span className="font-mono">{tsResult.isoUtc}</span>
                  <span className="text-muted-foreground">Your timezone</span>
                  <span className="font-mono">{tsResult.isoLocal}</span>
                  <span className="text-muted-foreground">Relative</span>
                  <span>{tsResult.relative}</span>
                  <span className="text-muted-foreground">Seconds</span>
                  <span className="font-mono">{tsResult.unixSeconds}</span>
                  <span className="text-muted-foreground">Milliseconds</span>
                  <span className="font-mono">{tsResult.unixMilliseconds}</span>
                </div>
                <p className="pt-1 text-xs text-muted-foreground">{tsResult.unitDisclosure}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <Label htmlFor="date-input" className="mb-2 flex items-center gap-2 text-sm font-medium">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              Date → timestamp
            </Label>
            <Input
              id="date-input"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              placeholder="2025-01-01T00:00:00Z"
              className="font-mono text-sm"
              spellCheck={false}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Strings without an explicit Z or offset parse in your local timezone — the same rule every JavaScript engine applies.
            </p>

            {dateError && (
              <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                {dateError}
              </p>
            )}

            {dateResult && (
              <div className="mt-4 grid grid-cols-1 gap-2 rounded-md border bg-muted/40 p-4 text-sm sm:grid-cols-[8rem_1fr]">
                <span className="text-muted-foreground">Seconds</span>
                <span className="font-mono">{dateResult.unixSeconds}</span>
                <span className="text-muted-foreground">Milliseconds</span>
                <span className="font-mono">{dateResult.unixMilliseconds}</span>
                <span className="text-muted-foreground">UTC check</span>
                <span className="font-mono">{dateResult.isoUtc}</span>
                <span className="text-muted-foreground">Relative</span>
                <span>{dateResult.relative}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mb-4">
          <h2 className="mb-3 text-lg font-semibold">Related tools</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((tool) => (
              <WebToolCard key={tool.id} name={tool.name} description={tool.description} tags={tool.tags} slug={tool.slug} icon={tool.icon} url={tool.url} />
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default UnixTimestampConverter;
