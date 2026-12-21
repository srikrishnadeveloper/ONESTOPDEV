import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import MainLayout from "@/layouts/MainLayout";
import ToolPageHeader from "@/components/ToolPageHeader";
import ToolCard from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { webTools, webToolsTags } from "@/data/webToolsData";
import { lucideIconMap } from "@/lib/lucideIcons";
import { cn } from "@/lib/utils";

const DynamicIcon = ({ name, size }: { name: keyof typeof lucideIconMap; size: number }) => {
  const IconComponent = lucideIconMap[name];
  if (!IconComponent) return null;
  return <IconComponent size={size} />;
};

const ToolsIndex = () => {
  const [searchParams] = useSearchParams();
  const linkedQuery = searchParams.get("q") ?? "";
  const [searchQuery, setSearchQuery] = useState(linkedQuery);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    setSearchQuery(linkedQuery);
  }, [linkedQuery]);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return webTools.filter((tool) => {
      const matchesQuery =
        query.length === 0 ||
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.some((tag) => tool.tags.includes(tag));

      return matchesQuery && matchesTags;
    });
  }, [searchQuery, selectedTags]);

  const toggleTag = (tag: string) => {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
  };

  return (
    <MainLayout>
      <ToolPageHeader
        title="All tools"
        description={`Search ${webTools.length} local browser utilities for formatting, generation, validation, conversion and inspection.`}
      />

      <section className="container mx-auto max-w-6xl px-4 py-6 md:py-8">
        <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="text"
              inputMode="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search tools, tasks, or categories"
              className="h-11 pl-10 pr-10"
              aria-label="Search local tools"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Clear tool search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-sm text-muted-foreground" aria-live="polite">
            {filteredTools.length} of {webTools.length} tools
          </p>
        </div>

        <div className="-mx-4 mb-6 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" aria-label="Filter tools by category">
          {webToolsTags.map((tag) => {
            const selected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleTag(tag)}
                className={cn(
                  "h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <h2 className="sr-only">Tool catalog</h2>
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTools.map((tool) => {
              const link = `/tools/${tool.slug}`;
              return (
                <Link
                  to={link}
                  key={tool.id}
                  className="h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <ToolCard
                    title={tool.name}
                    description={tool.description}
                    icon={<DynamicIcon name={tool.icon} size={18} />}
                    tags={tool.tags}
                    link={link}
                    className="h-full"
                  />
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border bg-card px-5 py-10 text-center">
            <h2 className="text-lg font-semibold text-card-foreground">No tools found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a broader term such as “json”, “css”, or “image”, or clear the selected filters.
            </p>
            <Button type="button" variant="outline" className="mt-5" onClick={clearFilters}>
              Show all tools
            </Button>
          </div>
        )}
      </section>
    </MainLayout>
  );
};

export default ToolsIndex;
