import React from "react";
import Section from "./Section";
import Tile from "./Tile";
import Chips from "./Chips";
import Dissertation from "./Dissertation";
import { projects } from "../data/content";

const GROUPS = [
  ["university", "University projects"],
  ["personal", "Personal projects"],
];

export default function Projects() {
  return (
    <Section id="projects" title="Projects" eyebrow="Things I've built">
      <Dissertation />
      {GROUPS.map(([category, title]) => (
        <div key={category}>
          <h3 className="band__sub">{title}</h3>
          <div className="cards">
            {projects
              .filter((p) => p.category === category && p.tier !== "lead")
              .map((project) => (
                <Tile key={project.title} className="card" tilt>
                  <h4>{project.title}</h4>
                  {project.time && <p className="muted">{project.time}</p>}
                  <p>{project.description}</p>
                  <Chips items={project.tech} />
                  {project.links.length > 0 && (
                    <p className="project-links">
                      {project.links.map((link) => (
                        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
                      ))}
                    </p>
                  )}
                </Tile>
              ))}
          </div>
        </div>
      ))}
    </Section>
  );
}
