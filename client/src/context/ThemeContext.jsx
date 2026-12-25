import { createContext, useEffect, useMemo, useState } from "react";

import {
  THEMES,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
} from "../constants/theme.constants";

export const ThemeContext = createContext(null);

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  return Object.values(THEMES).includes(savedTheme)
    ? savedTheme
    : DEFAULT_THEME;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getInitialTheme);

  const [systemTheme, setSystemTheme] = useState(() => {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? THEMES.DARK
      : THEMES.LIGHT;
  });

  // Resolve the actual theme.
  const resolvedTheme = theme === THEMES.SYSTEM ? systemTheme : theme;

  // Persist the selected preference.
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Listen for operating system theme changes.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (event) => {
      setSystemTheme(event.matches ? THEMES.DARK : THEMES.LIGHT);
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Apply the resolved theme to the document.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  // Synchronize theme when browser restores a page.
  useEffect(() => {
    const handlePageShow = () => {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

      if (Object.values(THEMES).includes(savedTheme)) {
        setTheme(savedTheme);
      }
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [theme, resolvedTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
