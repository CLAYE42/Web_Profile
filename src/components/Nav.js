import React, { useState } from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { links, profile } from "../data/content";

const items = [
  ["Home", "home"],
  ["Experience", "experience"],
  ["Projects", "projects"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Contact", "contact"],
];

// Name on the left, section links in the middle, social links on the right.
export default function Nav({ active }) {
  const [open, setOpen] = useState(false);
  // the intro tile counts as part of "Home"
  const current = active === "about" ? "home" : active;
  return (
    <header className={`nav${open ? " is-open" : ""}`} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <nav className="container nav__inner" aria-label="Main">
        <button type="button" className="icon-btn nav__menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>☰</button>
        <a href="#home" className="nav__name">{profile.name}</a>
        <ul className="nav__links" onClick={() => setOpen(false)}>
          {items.map(([label, id]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current === id ? "true" : undefined}>{label}</a>
            </li>
          ))}
        </ul>
        <ul className="nav__social">
          <li><a href={links.email} aria-label="Email"><FaEnvelope aria-hidden="true" /></a></li>
          <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin aria-hidden="true" /></a></li>
          <li><a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub aria-hidden="true" /></a></li>
        </ul>
      </nav>
    </header>
  );
}
