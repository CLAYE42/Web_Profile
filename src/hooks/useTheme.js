// src/hooks/useTheme.js
// Light/dark theme: remembers the choice, otherwise follows the system setting.
import { useCallback, useEffect, useState } from "react";

const KEY = "theme";

function initialTheme() {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (e) {
    /* storage unavailable: fall through */
  }
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(KEY, next);
      } catch (e) {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
