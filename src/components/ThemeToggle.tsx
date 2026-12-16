import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/providers/ThemeProvider";
import { toast } from "sonner";

const themeOrder = ["light", "dark", "system"] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const handleThemeCycle = () => {
    const nextTheme = themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length];
    setTheme(nextTheme);
    toast(`${nextTheme.charAt(0).toUpperCase() + nextTheme.slice(1)} theme activated`, {
      description: nextTheme === "system"
        ? "Following your system preference"
        : `Switched to ${nextTheme} mode`,
      position: "bottom-right",
      duration: 2000,
    });
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Theme: ${theme}. Activate to change theme`}
      title={`Theme: ${theme} (click to change)`}
      onClick={handleThemeCycle}
    >
      {theme === "system" ? (
        <Monitor className="h-5 w-5" />
      ) : theme === "dark" ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
