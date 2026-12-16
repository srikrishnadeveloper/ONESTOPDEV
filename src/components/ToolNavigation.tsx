import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { webTools } from "@/data/webToolsData";
import { Button } from "@/components/ui/button";

interface ToolNavigationProps {
  currentToolSlug?: string;
}

const ToolNavigation = ({ currentToolSlug }: ToolNavigationProps) => {
  const currentIndex = webTools.findIndex((tool) => tool.slug === currentToolSlug);
  const previousTool = currentIndex > 0 ? webTools[currentIndex - 1] : null;
  const nextTool = currentIndex >= 0 && currentIndex < webTools.length - 1 ? webTools[currentIndex + 1] : null;
  const currentTool = currentIndex >= 0 ? webTools[currentIndex] : null;

  return (
    <nav aria-label="Tool navigation" className="mb-8 flex flex-col gap-4 rounded-lg border border-border bg-card/60 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Button variant="ghost" size="sm" asChild className="gap-2 px-2">
          <Link to="/tools">
            <LayoutGrid className="h-4 w-4" />
            All tools
          </Link>
        </Button>
        {currentTool && (
          <>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-foreground">{currentTool.name}</span>
          </>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2">
        {previousTool ? (
          <Button variant="outline" size="sm" asChild className="gap-2">
            <Link to={`/tools/${previousTool.slug}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="max-w-24 sm:max-w-36 truncate">{previousTool.name}</span>
            </Link>
          </Button>
        ) : <span className="hidden sm:inline-block w-24" />}
        {nextTool && (
          <Button variant="outline" size="sm" asChild className="gap-2">
            <Link to={`/tools/${nextTool.slug}`}>
              <span className="max-w-24 sm:max-w-36 truncate">{nextTool.name}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </nav>
  );
};

export default ToolNavigation;
