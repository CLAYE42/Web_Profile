import React from "react";
import { FaMoon, FaSun } from "react-icons/fa";
import { profile } from "../data/content";

const items = [
  ["About", "about"],
  ["Experience", "experience"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Contact", "contact"],
];

export default function Nav({ active, theme, onToggleTheme }) {
  const next = theme === "dark" ? "light" : "dark";
  return (
    <header className="nav">
      <nav className="container nav__inner" aria-label="Main">
        <a href="#about" className="nav__name">
          {profile.name}
        </a>
        <ul className="nav__links">
          {items.map(([label, id]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "true" : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={`Switch to ${next} theme`}>
          {theme === "dark" ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
        </button>
      </nav>
    </header>
  );
}
