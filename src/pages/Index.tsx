import Hero from "@/components/Hero";
import ToolsGrid from "@/components/ToolsGrid";
import { ArrowRight, Bot, Database, Gift } from "lucide-react";
import { Link } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import { aiToolsData } from "@/data/aiToolsData";
import { apiList } from "@/data/apisData";
import { perks } from "@/data/perksData";

const directories = [
  {
    title: "AI hub",
    description: "Catalogued AI products with pricing, features and practical development use cases.",
    count: aiToolsData.length,
    examples: aiToolsData.slice(0, 3).map((tool) => tool.name),
    href: "/ai-hub",
    icon: Bot,
  },
  {
    title: "API directory",
    description: "Key links, documentation and free-tier notes for commonly used developer APIs.",
    count: apiList.length,
    examples: apiList.slice(0, 3).map((api) => api.name),
    href: "/developer-apis",
    icon: Database,
  },
  {
    title: "Developer perks",
    description: "Student packs, credits and programs collected with direct deep links.",
    count: perks.length,
    examples: perks.slice(0, 3).map((perk) => perk.name),
    href: "/dev-perks",
    icon: Gift,
  },
];

const Index = () => {
  return (
    <MainLayout>
      <Hero />

      <ToolsGrid
        title="Open a tool"
        subtitle="Start with the utilities developers reach for most often, or search the complete catalogue above."
        limit={8}
        showViewAll
      />

      <section className="border-t py-8 sm:py-10">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.015em] text-foreground">More developer directories</h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                The toolbox stays primary; these quieter hubs carry reference material and external opportunities.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {directories.map((directory) => {
              const Icon = directory.icon;
              return (
                <Link
                  key={directory.title}
                  to={directory.href}
                  className="group rounded-2xl border bg-card p-5 transition-colors duration-150 hover:border-primary/30 hover:bg-primary/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-semibold text-card-foreground">{directory.title}</h3>
                        <p className="text-xs text-muted-foreground">{directory.count} entries</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>

                  <p className="mt-4 text-sm leading-6 text-muted-foreground">{directory.description}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {directory.examples.map((example) => (
                      <span key={example} className="rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground">
                        {example}
                      </span>
                    ))}
                  </div>

                  <span className="mt-5 inline-flex items-center text-sm font-medium text-primary">
                    Open {directory.title}
                    <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Index;
