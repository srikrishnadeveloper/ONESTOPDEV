
import { Link } from "react-router-dom";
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
}

const ToolsGrid: React.FC<ToolsGridProps> = ({ title, subtitle, category }) => {
  // Render the real catalog from webToolsData — the previous hardcoded list of
  // six sample tools showed less than a quarter of what the site actually ships.
  const tools = webTools.map((tool) => ({
    title: tool.name,
    description: tool.description,
    icon: <DynamicIcon name={tool.icon} size={20} />,
    tags: tool.tags,
    link: `/tools/${tool.slug}`,
  }));

  // Filter tools by category if provided
  const filteredTools = category
    ? tools.filter(tool => tool.tags?.includes(category))
    : tools;

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">{title}</h2>
          {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTools.map((tool, index) => (
            <Link to={tool.link} key={index} className="h-full">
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
