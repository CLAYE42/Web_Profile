import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { deliverySkills, skills } from "../data/content";

const KINDS = [
  { kind: "coding", title: "Coding skills" },
  { kind: "professional", title: "Professional skills" },
];

export default function Skills() {
  return (
    <Tile id="skills" className="t-skills">
      <p className="eyebrow">What I work with</p>
      <h2>Skills</h2>
      {KINDS.map(({ kind, title }) => (
        <div key={kind} className="skill-group">
          <h3>{title}</h3>
          {skills
            .filter((group) => group.kind === kind)
            .map((group) => (
              <div key={group.group}>
                {kind === "coding" && <p className="muted">{group.group}</p>}
                <Chips items={group.items} strong={group.level === "strong"} />
              </div>
            ))}
          {kind === "professional" && (
            <div>
              <p className="muted">Professional delivery</p>
              <Chips items={deliverySkills} />
            </div>
          )}
        </div>
      ))}
    </Tile>
  );
}
