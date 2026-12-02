"use client"

import { useEffect, useSyncExternalStore } from "react";
import { ThemeContext, type Theme } from "./ThemeContext";

const themeStorageKey = "theme";
const themeChangeEvent = "portfolio-theme-change";

const systemTheme = (): Theme =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";

// Follow the stored choice if there is one, otherwise the OS preference.
const getStoredTheme = (): Theme => {
    const stored = localStorage.getItem(themeStorageKey) as Theme | null;
    return stored === "light" || stored === "dark" ? stored : systemTheme();
}

const subscribeToTheme = (callback: () => void) => {
    const media = window.matchMedia("(prefers-color-scheme: light)");

    window.addEventListener("storage", callback);
    window.addEventListener(themeChangeEvent, callback);
    media.addEventListener("change", callback);

    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(themeChangeEvent, callback);
        media.removeEventListener("change", callback);
    }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useSyncExternalStore<Theme>(subscribeToTheme, getStoredTheme, () => "dark");

    // Keep the <html> class in sync with the resolved theme.
    useEffect(() => {
        document.documentElement.classList.toggle("light", theme === "light");
    }, [theme]);

    const setTheme = (next: Theme) => {
        localStorage.setItem(themeStorageKey, next);
        window.dispatchEvent(new Event(themeChangeEvent));
    }

    const value = {
        theme,
        setTheme,
        toggleTheme: () => setTheme(theme === "light" ? "dark" : "light"),
    }

    return (
        <ThemeContext value={value}>
            {children}
        </ThemeContext>
    )
}
