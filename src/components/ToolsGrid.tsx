import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ToolCard from "./ToolCard";
import { webTools } from "@/data/webToolsData";
import { lucideIconMap } from "@/lib/lucideIcons";

// Render a registry icon by name without importing the full lucide module.
const DynamicIcon = ({ name, size }: { name: keyof typeof lucideIconMap; size: number }) => {
  const IconComponent = lucideIconMap[name];
  if (!IconComponent) return null;
  return <IconComponent size={size} />;
};

interface ToolsGridProps {
  title: string;
  subtitle?: string;
  category?: string;
  limit?: number;
  showViewAll?: boolean;
}

const ToolsGrid: React.FC<ToolsGridProps> = ({ title, subtitle, category, limit, showViewAll = false }) => {
  const tools = webTools.map((tool) => ({
    title: tool.name,
    description: tool.description,
    icon: <DynamicIcon name={tool.icon} size={18} />,
    tags: tool.tags,
    link: `/tools/${tool.slug}`,
  }));

  const filteredTools = category
    ? tools.filter(tool => tool.tags?.includes(category))
    : tools;
  const visibleTools = limit ? filteredTools.slice(0, limit) : filteredTools;

  return (
    <section className="py-8 sm:py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-[-0.015em] text-foreground">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{subtitle}</p>}
          </div>
          {showViewAll && (
            <Link to="/tools" className="inline-flex items-center min-h-6 text-sm font-medium text-primary hover:underline">
              View all {filteredTools.length} tools
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleTools.map((tool) => (
            <Link
              to={tool.link}
              key={tool.link}
              className="h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <ToolCard
                title={tool.title}
                description={tool.description}
                icon={tool.icon}
                tags={tool.tags}
                link={tool.link}
                className="h-full"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ToolsGrid;
