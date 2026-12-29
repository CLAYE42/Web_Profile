import React from "react";
import Tile from "./Tile";
import DocViewer from "./DocViewer";
import Chips from "./Chips";
import { projects } from "../data/content";

// Wide featured banner for the lead project.
export default function Dissertation() {
  const lead = projects.find((p) => p.tier === "lead");
  return (
    <Tile className="t-lead" tilt>
      <p className="eyebrow">Featured project · {lead.time}</p>
      <h3>{lead.title}</h3>
      <p className="award">{lead.award}</p>
      <p>{lead.description}</p>
      <Chips items={lead.tech} strong />
      {lead.dissertation && <p><DocViewer file={lead.dissertation} /></p>}
      <p className="project-links">
        {lead.links.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
        ))}
      </p>
    </Tile>
  );
}
