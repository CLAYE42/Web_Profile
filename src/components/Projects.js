import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { projects } from "../data/content";

export default function Projects() {
  const featured = projects.filter((p) => p.tier === "featured");
  const others = projects.filter((p) => p.tier === "other");

  return (
    <>
      {featured.map((project) => (
        <Tile key={project.title} className="t-proj" tilt>
          {project.time && <p className="eyebrow">{project.time}</p>}
          <h2>{project.title}</h2>
          <p>{project.description}</p>
          <Chips items={project.tech} />
          {project.links.length > 0 && (
            <p className="project-links">
              {project.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </p>
          )}
        </Tile>
      ))}
      <Tile className="t-more">
        <h2>More projects</h2>
        <ul className="more">
          {others.map((project) => (
            <li key={project.title}>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <p className="muted">{project.tech.join(", ")}</p>
              {project.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
            </li>
          ))}
        </ul>
      </Tile>
    </>
  );
}
