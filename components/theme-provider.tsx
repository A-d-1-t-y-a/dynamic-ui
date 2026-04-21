"use client";

import { createContext, useContext, useEffect, ReactNode } from "react";
import { usePlatformStore } from "../store/platform-store";
import { Theme } from "../types";

interface ThemeContextType {
  theme: Theme | null;
  applyTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: null,
  applyTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: ReactNode;
}

// Convert hex to HSL more efficiently
const hexToHsl = (hex: string): string => {
  if (!hex.startsWith("#")) return hex;

  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(
    l * 100
  )}%`;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { currentPlatform } = usePlatformStore();
  const theme = currentPlatform?.theme || null;

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;

    // Apply theme colors as CSS variables efficiently
    const colorMappings = {
      "--theme-primary": newTheme.colors.primary,
      "--theme-secondary": newTheme.colors.secondary,
      "--theme-accent": newTheme.colors.accent,
      "--theme-background": newTheme.colors.background,
      "--theme-foreground": newTheme.colors.foreground,
      "--theme-muted": newTheme.colors.muted,
      "--theme-border": newTheme.colors.border,
    };

    // Apply all color variables
    Object.entries(colorMappings).forEach(([property, value]) => {
      root.style.setProperty(property, hexToHsl(value));
    });

    // Apply typography
    root.style.setProperty(
      "--theme-font-family",
      newTheme.typography.fontFamily
    );

    // Apply theme mode
    root.classList.remove("light", "dark");
    if (newTheme.mode === "dark") {
      root.classList.add("dark");
    } else if (newTheme.mode === "light") {
      root.classList.add("light");
    } else {
      // System mode
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      root.classList.add(prefersDark ? "dark" : "light");
    }
  };

  useEffect(() => {
    if (theme) {
      applyTheme(theme);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, applyTheme }}>
      <div
        className="theme-applied min-h-screen"
        style={{ fontFamily: theme?.typography.fontFamily || "Inter" }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
