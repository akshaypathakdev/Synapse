import { Moon, Sun } from "lucide-react";
import useTheme from "../../hooks/useTheme";
import { THEMES } from "../../constants/theme.constants";

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();

  const isDark = resolvedTheme === THEMES.DARK;

  const toggleTheme = () => {
    setTheme(isDark ? THEMES.LIGHT : THEMES.DARK);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="
        flex h-10 w-10 items-center justify-center
        rounded-md border border-border
        bg-surface text-text-secondary
        transition-colors duration-normal
        hover:bg-surface-hover hover:text-text-primary
      "
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};

export default ThemeToggle;
