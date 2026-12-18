import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { projects } from "../data/content";

export default function Dissertation() {
  const lead = projects.find((p) => p.tier === "lead");
  return (
    <Tile id="projects" className="t-lead" tilt>
      <p className="eyebrow">Featured project · {lead.time}</p>
      <h2>{lead.title}</h2>
      <p className="award">{lead.award}</p>
      <p>{lead.description}</p>
      <Chips items={lead.tech} strong />
      <p className="project-links">
        {lead.links.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        ))}
      </p>
    </Tile>
  );
}
