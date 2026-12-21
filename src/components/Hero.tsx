import { Button } from "@/components/ui/button";
import GlobalSearch from "@/components/GlobalSearch";
import { aiToolsData } from "@/data/aiToolsData";
import { apiList } from "@/data/apisData";
import { perks } from "@/data/perksData";
import { webTools } from "@/data/webToolsData";
import { lucideIconMap } from "@/lib/lucideIcons";
import { ArrowRight, Search } from "lucide-react";
import { Link } from "react-router-dom";

const quickSlugs = [
  "json-formatter",
  "regex-tester",
  "color-palette",
  "markdown-preview",
  "api-request-tester",
  "image-compressor",
];

const quickTools = quickSlugs
  .map((slug) => webTools.find((tool) => tool.slug === slug))
  .filter((tool): tool is (typeof webTools)[number] => Boolean(tool));

const Hero = () => {
  return (
    <section className="border-b bg-[linear-gradient(180deg,hsl(var(--background)),hsl(var(--muted)/0.34))] py-5 sm:py-8 lg:py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
          <div className="min-w-0 max-w-xl lg:col-start-1 lg:row-start-1">
            <p className="text-sm font-medium text-muted-foreground">Developer utility launcher</p>
            <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-4xl lg:text-[2.35rem] lg:leading-[1.08]">
              Open developer tools without hunting through bookmarks.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Search local formatters, generators, API references, AI tools and developer perks from one fast surface. Authentication stays optional.
            </p>

          </div>

          <div className="min-w-0 rounded-2xl border bg-card p-4 shadow-sm sm:p-5 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-card-foreground">Quick search</h2>
                <p className="mt-1 text-sm text-muted-foreground">Type a tool, API, perk or AI product.</p>
              </div>
              <kbd className="hidden rounded-md border bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground sm:block">Ctrl K</kbd>
            </div>

            <div className="mt-4">
              <GlobalSearch
                variant="inline"
                maxResults={6}
                placeholder="Try “json” or “github student”"
                autoFocus={false}
                // Never autofocus on load: it strands keyboard users deep in the
                // page, defeating skip-navigation and robbing screen-reader users
                // of all page context. Ctrl+K — advertised immediately above —
                // remains the power-user path.
              />
            </div>

            <div className="mt-5 border-t pt-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-card-foreground">Frequently opened</h3>
                <Link to="/tools" className="inline-flex items-center min-h-6 text-sm font-medium text-muted-foreground hover:underline">
                  All tools
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {quickTools.map((tool) => {
                  const Icon = lucideIconMap[tool.icon] || Search;
                  return (
                    <Link
                      key={tool.id}
                      to={`/tools/${tool.slug}`}
                      className="group flex min-h-[48px] items-center gap-3 rounded-xl border bg-background px-3 py-2.5 transition-colors duration-150 hover:border-primary/35 hover:bg-primary/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{tool.name}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>


          <div className="min-w-0 max-w-xl lg:col-start-1 lg:row-start-2">
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Button className="h-11 px-5" asChild>
                <Link to="/tools">
                  Browse tools
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" className="h-11 px-5" asChild>
                <Link to="/ai-hub">Explore AI hub</Link>
              </Button>
            </div>

            <dl className="mt-6 grid max-w-md grid-cols-3 gap-3 border-t pt-4 text-sm">
              {[
                [webTools.length, "local tools"],
                [aiToolsData.length, "AI entries"],
                [apiList.length + perks.length, "APIs + perks"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-semibold text-foreground">{value}</dd>
                  <dd className="mt-0.5 text-xs text-muted-foreground">{label}</dd>
                </div>
              ))}
            </dl>

          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
