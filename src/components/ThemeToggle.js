import React from "react";
import { FaMoon, FaSun } from "react-icons/fa";

// Floating light/dark switch, fixed to the bottom-right corner.
export default function ThemeToggle({ theme, onToggle }) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="icon-btn theme-fab" onClick={onToggle} aria-label={`Switch to ${next} theme`}>
      {theme === "dark" ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
    </button>
  );
}
