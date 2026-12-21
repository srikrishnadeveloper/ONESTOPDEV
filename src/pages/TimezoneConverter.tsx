import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { convertTimezone, interpretQuality, COMMON_ZONES } from "@/lib/tzConvertCore";

const TimezoneConverter: React.FC = () => {
  const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const [date, setDate] = useState(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`);
  const [time, setTime] = useState(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
  const [sourceZone, setSourceZone] = useState(localTz);
  const [customTarget, setCustomTarget] = useState("");
  const [targets, setTargets] = useState<string[]>(["UTC", "America/New_York", "Europe/London"]);

  const allTargets = useMemo(() => {
    const list = [...targets];
    if (customTarget.trim() && !list.includes(customTarget.trim())) list.push(customTarget.trim());
    return list;
  }, [targets, customTarget]);

  const result = useMemo(
    () => convertTimezone(date, time, sourceZone, allTargets),
    [date, time, sourceZone, allTargets]
  );
  const dstNote = useMemo(() => interpretQuality(date, time, sourceZone), [date, time, sourceZone]);

  const relatedTools = webTools.filter((t) =>
    ["unix-timestamp-converter", "cron-next-runs", "cron-explainer"].includes(t.slug)
  );

  const toggleTarget = (zone: string) =>
    setTargets((cur) => (cur.includes(zone) ? cur.filter((z) => z !== zone) : [...cur, zone]));

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="timezone-converter" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Timezone Converter</h1>
        <p className="mb-6 text-muted-foreground">
          Convert a wall-clock time between IANA timezones with correct DST handling — powered
          by luxon, exact for half-hour and 45-minute offsets.
        </p>

        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="tz-date" className="mb-1 block text-sm font-medium">Date</label>
                <input
                  id="tz-date" type="date" value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="tz-time" className="mb-1 block text-sm font-medium">Time</label>
                <input
                  id="tz-time" type="time" value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="tz-source" className="mb-1 block text-sm font-medium">From timezone</label>
                <input
                  id="tz-source" value={sourceZone}
                  onChange={(e) => setSourceZone(e.target.value)}
                  placeholder="Asia/Kolkata"
                  className="w-full rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                  spellCheck={false}
                  list="tz-common-zones"
                />
              </div>
            </div>
            <datalist id="tz-common-zones">
              {COMMON_ZONES.map((z) => <option key={z} value={z} />)}
            </datalist>

            <fieldset className="mt-4">
              <legend className="text-sm font-medium">Convert to</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {COMMON_ZONES.slice(0, 8).map((zone) => (
                  <button
                    key={zone} type="button" onClick={() => toggleTarget(zone)}
                    aria-pressed={targets.includes(zone)}
                    className={`rounded-md border px-2 py-1 text-xs hover:bg-muted ${targets.includes(zone) ? "bg-muted font-medium" : ""}`}
                  >
                    {zone.split("/").pop()}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="mt-3">
              <label htmlFor="tz-custom" className="mb-1 block text-sm font-medium">
                Add another zone <span className="font-normal text-muted-foreground">(IANA name)</span>
              </label>
              <input
                id="tz-custom" value={customTarget}
                onChange={(e) => setCustomTarget(e.target.value)}
                placeholder="America/Sao_Paulo"
                className="w-full max-w-xs rounded-md border bg-transparent text-foreground px-3 py-2 font-mono text-sm"
                spellCheck={false}
                list="tz-common-zones"
              />
            </div>

            {dstNote && <p role="status" className="mt-3 text-sm text-amber-700 dark:text-amber-400">{dstNote}</p>}
            {result.error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{result.error}</p>}
            {result.instant && (
              <div className="mt-4" data-testid="tz-output">
                <p className="text-sm text-muted-foreground">
                  {result.source} = <span className="font-mono">{result.instant}</span>
                </p>
                <ul className="mt-2 space-y-1">
                  {result.targets.map((t) => (
                    <li key={t.zone} className="rounded-md border bg-muted/40 px-3 py-1.5 text-sm">
                      <span className="font-medium">{t.zone}</span>
                      {t.error ? (
                        <span className="ml-2 text-red-700 dark:text-red-400">{t.error}</span>
                      ) : (
                        <span className="ml-2">{t.local} <span className="text-muted-foreground">({t.offset})</span></span>
                      )}
                    </li>
                  ))}
                </ul>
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

export default TimezoneConverter;
