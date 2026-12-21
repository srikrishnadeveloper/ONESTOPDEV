import React, { useMemo, useState } from "react";
import MainLayout from "@/layouts/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import WebToolCard from "@/components/WebToolCard";
import { webTools } from "@/data/webToolsData";
import ToolNavigation from "@/components/ToolNavigation";
import { parseBezier, evaluateAtProgress, sampleCurve, NAMED_EASINGS } from "@/lib/cubicBezierCore";

const CubicBezierTool: React.FC = () => {
  const [input, setInput] = useState("0.25, 0.1, 0.25, 1");
  const [progress, setProgress] = useState(0.5);

  const result = useMemo(() => {
    try {
      const b = parseBezier(input);
      return { bezier: b, points: sampleCurve(b, 60), error: null as string | null };
    } catch (e) {
      return { bezier: null, points: [], error: (e as Error).message };
    }
  }, [input]);

  const y = result.bezier ? evaluateAtProgress(result.bezier, progress) : null;

  const relatedTools = webTools.filter((t) =>
    ["css-animation-generator", "css-clamp-generator", "css-gradient-generator"].includes(t.slug)
  );

  // SVG curve path
  const W = 300, H = 200, PAD = 20;
  const toSvg = (px: number, py: number) => ({
    sx: PAD + px * (W - 2 * PAD),
    sy: H - PAD - py * (H - 2 * PAD),
  });
  const pathD = result.points.length
    ? result.points.map((p, i) => {
        const { sx, sy } = toSvg(p.x, p.y);
        return `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
      }).join(" ")
    : "";

  return (
    <MainLayout>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <ToolNavigation currentToolSlug="cubic-bezier-visualizer" />
        <h1 className="mb-2 mt-4 text-2xl font-bold">Cubic-Bezier Timing Visualizer</h1>
        <p className="mb-6 text-muted-foreground">
          Visualize CSS <code>cubic-bezier(x1, y1, x2, y2)</code> easing curves with exact Bernstein
          math. X values must be in [0,1] per spec; Y may overshoot for springy easings.
        </p>

        <Card>
          <CardContent className="pt-6">
            <label htmlFor="bezier-input" className="mb-1 block text-sm font-medium">Bezier values</label>
            <input
              id="bezier-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full max-w-md rounded-md border bg-background px-3 py-2 font-mono text-sm"
              spellCheck={false}
            />
            {result.error && (
              <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{result.error}</p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {Object.keys(NAMED_EASINGS).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    const b = NAMED_EASINGS[name];
                    setInput(`${b.x1}, ${b.y1}, ${b.x2}, ${b.y2}`);
                  }}
                  className="rounded-md border px-2.5 py-1 font-mono text-xs hover:bg-muted"
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setInput("0.5, 1.8, 0.5, -0.5")}
                className="rounded-md border px-2.5 py-1 font-mono text-xs hover:bg-muted"
              >
                springy (overshoot)
              </button>
            </div>

            {result.bezier && (
              <div className="mt-6 flex flex-wrap items-start gap-8">
                <svg width={W} height={H} className="rounded-md border bg-muted/20" data-testid="bezier-curve">
                  <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={PAD} stroke="currentColor" strokeOpacity="0.15" strokeDasharray="4" />
                  <path d={pathD} fill="none" stroke="currentColor" strokeWidth="2" className="text-primary" />
                  {(() => {
                    const p1 = toSvg(0, 0), c1 = toSvg(result.bezier.x1, result.bezier.y1);
                    const p2 = toSvg(1, 1), c2 = toSvg(result.bezier.x2, result.bezier.y2);
                    return (
                      <>
                        <line x1={p1.sx} y1={p1.sy} x2={c1.sx} y2={c1.sy} stroke="currentColor" strokeOpacity="0.4" />
                        <line x1={p2.sx} y1={p2.sy} x2={c2.sx} y2={c2.sy} stroke="currentColor" strokeOpacity="0.4" />
                        <circle cx={c1.sx} cy={c1.sy} r="4" className="fill-primary" />
                        <circle cx={c2.sx} cy={c2.sy} r="4" className="fill-primary" />
                      </>
                    );
                  })()}
                </svg>

                <div className="min-w-56 flex-1">
                  <label htmlFor="bezier-progress" className="mb-1 block text-sm font-medium">
                    Animation progress: {(progress * 100).toFixed(0)}% → value {y?.toFixed(3)}
                  </label>
                  <input
                    id="bezier-progress"
                    type="range" min={0} max={1} step={0.01}
                    value={progress}
                    onChange={(e) => setProgress(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="mt-4 h-3 w-full overflow-hidden rounded bg-muted">
                    <div
                      className="h-full bg-primary transition-none"
                      style={{ width: `${(y ?? 0) * 100}%` }}
                      data-testid="bezier-value-bar"
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    The bar shows the eased value: at {(progress * 100).toFixed(0)}% through the animation's
                    time, the animated property has covered {(100 * (y ?? 0)).toFixed(1)}% of its journey.
                  </p>
                  <code className="mt-3 block rounded bg-muted/40 px-2 py-1.5 text-xs">
                    transition-timing-function: cubic-bezier({input.split(",").map(s => s.trim()).join(", ")});
                  </code>
                </div>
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

export default CubicBezierTool;
