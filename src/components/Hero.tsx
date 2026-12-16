import { Button } from "@/components/ui/button";
import { aiToolsData } from "@/data/aiToolsData";
import { apiList } from "@/data/apisData";
import { perks } from "@/data/perksData";
import { webTools } from "@/data/webToolsData";
import { ChevronRight, Code, Command, Database, Search, UserPlus, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const consoleRows = [
  { command: "json formatter", result: "/tools/json-formatter", status: "ready" },
  { command: "regex tester", result: "/tools/regex-tester", status: "live" },
  { command: "student pack", result: "/dev-perks?search=github", status: "deep link" },
  { command: "api request tester", result: "/tools/api-request-tester", status: "http" },
  { command: "markdown preview", result: "/tools/markdown-preview", status: "live" },
  { command: "color palette", result: "/tools/color-palette", status: "copy" },
];

const Hero = () => {
  const stats = [
    {
      icon: <Code className="h-5 w-5" />,
      value: String(webTools.length),
      label: "local utilities",
      detail: "formatters, generators and inspectors",
    },
    {
      icon: <Zap className="h-5 w-5" />,
      value: String(aiToolsData.length),
      label: "AI tools",
      detail: "catalogued with pricing and features",
    },
    {
      icon: <Database className="h-5 w-5" />,
      value: String(apiList.length),
      label: "API directories",
      detail: "key links, docs and free tiers",
    },
    {
      icon: <UserPlus className="h-5 w-5" />,
      value: String(perks.length),
      label: "dev perks",
      detail: "student packs, credits and offers",
    },
  ];

  return (
    <section className="hero-section relative overflow-hidden py-6 md:py-10">
      <div className="container mx-auto px-4">
        <div className="overflow-hidden rounded-[1.75rem] border border-slate-800 bg-[#101720] text-slate-100 shadow-2xl shadow-slate-950/20">
          <div className="grid lg:grid-cols-[1.02fr_0.98fr]">
            <div className="hero-copy relative p-6 sm:p-9 lg:p-12">
              <div className="absolute inset-0 grid-bg opacity-[0.08]" />
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-lime-300/25 bg-lime-300/10 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-lime-200">
                  <Command className="h-3.5 w-3.5" />
                  Ctrl+K operating layer
                </div>

                <h1 className="hero-title mt-6 text-4xl font-black tracking-[-0.055em] text-balance sm:text-5xl lg:text-6xl">
                  The developer toolbox that behaves like a command line.
                </h1>

                <p className="hero-copy-text mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
                  OneStopDev keeps utilities, AI directories, API key links and developer perks behind one fast search surface — no hunting through bookmarks, no dead-end resource cards.
                </p>

                <div className="hero-actions mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="group border-0 bg-lime-300 font-semibold text-slate-950 hover:bg-lime-200" asChild>
                    <Link to="/tools/developer-tools">
                      Open the workbench
                      <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="border-slate-600 bg-transparent text-slate-100 hover:bg-slate-800 hover:text-white" asChild>
                    <Link to="/ai-hub">Browse AI hub</Link>
                  </Button>
                </div>

                <div className="hero-mini-stats mt-8 grid grid-cols-3 max-w-lg overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/40 font-mono text-center">
                  {[
                    ["ctrl+k", "search"],
                    [`${webTools.length}+`, "workflows"],
                    ["auth", "optional"],
                  ].map(([value, label]) => (
                    <div key={label} className="border-r border-slate-700/80 px-3 py-3 last:border-r-0">
                      <div className="text-sm font-bold text-lime-200">{value}</div>
                      <div className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate-500">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 bg-slate-950/45 p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-9">
              <div className="flex h-full min-h-[360px] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1018] shadow-2xl shadow-black/30">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-lime-300/80" />
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">command-center</div>
                </div>

                <div className="border-b border-slate-800 p-4">
                  <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 font-mono text-sm text-slate-300">
                    <Search className="h-4 w-4 text-lime-200" />
                    <span>json formatter</span>
                    <span className="ml-auto rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-500">⌘K</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 p-4 font-mono text-sm">
                  {consoleRows.map((row) => (
                    <Link key={row.command} to={row.result} className="group grid grid-cols-[1fr_auto] gap-3 rounded-lg border border-transparent px-3 py-2.5 text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-900/80">
                      <span className="min-w-0">
                        <span className="text-lime-300">›</span> {row.command}
                        <span className="mt-1 block truncate text-xs text-slate-500">{row.result}</span>
                      </span>
                      <span className="self-start rounded-full border border-lime-300/20 bg-lime-300/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-lime-200">{row.status}</span>
                    </Link>
                  ))}
                </div>

                <div className="grid grid-cols-2 border-t border-slate-800 font-mono text-[11px] text-slate-500">
                  <div className="border-r border-slate-800 px-4 py-3">local-first utilities</div>
                  <div className="px-4 py-3 text-right text-lime-200">static-demo safe</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid border-t border-slate-800 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((feature) => (
              <div key={feature.label} className="border-b border-slate-800 p-5 last:border-b-0 sm:border-r xl:border-b-0 xl:last:border-r-0">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-lime-300/20 bg-lime-300/10 p-2 text-lime-200">{feature.icon}</div>
                  <div>
                    <div className="font-mono text-xl font-bold text-white">{feature.value}</div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime-200/80">{feature.label}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{feature.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
