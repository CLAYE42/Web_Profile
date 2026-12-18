import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { skills } from "../data/content";

export default function Skills() {
  return (
    <Tile id="skills" className="t-skills">
      <p className="eyebrow">Coding and professional</p>
      <h2>Skills</h2>
      {skills.map((group) => (
        <div key={group.group} className="skill-group">
          <h3>{group.group}</h3>
          <Chips items={group.items} strong={group.level === "strong"} />
        </div>
      ))}
    </Tile>
  );
}
