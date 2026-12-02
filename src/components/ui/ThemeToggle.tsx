"use client"

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface ThemeToggleProps {
  size?: number;
  className?: string;
}

const ThemeToggle = ({ size = 20, className = "" }: ThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className={`p-2 cursor-pointer rounded-lg hover:bg-brand-muted/50 focus:outline-none focus-visible:ring focus-visible:ring-zinc-500 transition-all duration-200 ${className}`}
    >
      {isLight ? <Moon size={size} /> : <Sun size={size} />}
    </button>
  );
};

export default ThemeToggle;
