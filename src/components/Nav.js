import React from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { links } from "../data/content";

const items = [
  ["Home", "home"],
  ["Experience", "experience"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Contact", "contact"],
];

export default function Nav({ active }) {
  // the intro tile counts as part of "Home"
  const current = active === "about" ? "home" : active;
  return (
    <header className="nav">
      <nav className="container nav__inner" aria-label="Main">
        <ul className="nav__links">
          {items.map(([label, id]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current === id ? "true" : undefined}>{label}</a>
            </li>
          ))}
        </ul>
        <ul className="nav__social">
          <li><a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub aria-hidden="true" /></a></li>
          <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin aria-hidden="true" /></a></li>
          <li><a href={links.email} aria-label="Email"><FaEnvelope aria-hidden="true" /></a></li>
        </ul>
      </nav>
    </header>
  );
}
