import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";

interface ToolCardProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  imageSrc?: string;
  link?: string;
  className?: string;
  tags?: string[];
  isExternal?: boolean;
}

const ToolCard: React.FC<ToolCardProps> = ({
  title,
  description,
  icon,
  imageSrc,
  link,
  className,
  tags,
  isExternal = false,
}) => {
  const content = (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          )}
          {imageSrc && (
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-muted">
              <img src={imageSrc} alt={title} className="h-full w-full object-cover" />
            </div>
          )}
          <h3 className="text-sm font-semibold leading-5 text-card-foreground sm:text-[0.95rem]">{title}</h3>
        </div>
        {link && isExternal && (
          <ExternalLink
            size={15}
            className="mt-1 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
          />
        )}
      </div>

      <p className="flex-grow text-sm leading-6 text-muted-foreground">{description}</p>

      {tags && tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-block rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "group block h-full overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow,transform] duration-150",
        "hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md",
        link ? "cursor-pointer" : "cursor-default",
        className
      )}
    >
      {content}
    </div>
  );
};

export default ToolCard;
