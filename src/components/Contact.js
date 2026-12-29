import React from "react";
import { links, profile } from "../data/content";

export default function Contact() {
  return (
    <footer id="contact" className="footer container">
      <span className="muted">© {new Date().getFullYear()} {profile.name}</span>
      <a href={links.email}>Email</a>
      <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    </footer>
  );
}
