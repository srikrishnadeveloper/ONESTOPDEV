
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import UserProfileSection from "./UserProfileSection";
import SearchBar from "./SearchBar";
import AIChatButton from "./AIChatButton";

interface HeaderProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ isSidebarOpen, toggleSidebar }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const searchOwningRoutes = new Set(["/", "/tools", "/tools/developer-tools", "/ai-hub", "/dev-perks", "/developer-apis"]);
  const showContextualSearch = !searchOwningRoutes.has(location.pathname);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-all duration-200",
        isScrolled ? "bg-background/80 backdrop-blur-md" : "bg-background"
      )}
    >
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 md:flex"
            onClick={toggleSidebar}
            aria-label={isSidebarOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isSidebarOpen}
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
          <Link to="/" className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" aria-hidden="true" />
            <span className="text-lg font-semibold tracking-[-0.01em] text-foreground">
              OneStopDev
            </span>
          </Link>
        </div>

        {showContextualSearch ? (
          <div className="hidden md:flex flex-1 justify-center px-4">
            <SearchBar className="max-w-xl" />
          </div>
        ) : (
          <div className="hidden" aria-hidden="true">
            <SearchBar />
          </div>
        )}

        <div className="flex items-center gap-2 md:gap-4">
          <AIChatButton inline />
          <ThemeToggle />
          <div className="hidden sm:block">
            <UserProfileSection isSidebarOpen={false} />
          </div>
        </div>
      </div>
      {showContextualSearch && (
        <div className="border-t px-4 py-2 md:hidden">
          <SearchBar className="max-w-full" />
        </div>
      )}
    </header>
  );
};

export default Header;
