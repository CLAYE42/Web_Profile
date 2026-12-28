import React from "react";
import Section from "./Section";
import Tile from "./Tile";
import Chips from "./Chips";
import { deliverySkills, skills } from "../data/content";

export default function Skills() {
  const coding = skills.filter((g) => g.kind === "coding");
  const professional = skills.filter((g) => g.kind === "professional");
  return (
    <Section id="skills" title="Skills" eyebrow="What I work with" alt>
      <div className="columns">
        <Tile>
          <h3>Coding skills</h3>
          {coding.map((group) => (
            <div key={group.group} className="skill-group">
              <p className="muted">{group.group}</p>
              <Chips items={group.items} strong={group.level === "strong"} />
            </div>
          ))}
        </Tile>
        <Tile>
          <h3>Professional skills</h3>
          {professional.map((group) => (
            <div key={group.group} className="skill-group">
              <p className="muted">Working with people</p>
              <Chips items={group.items} />
            </div>
          ))}
          <div className="skill-group">
            <p className="muted">Professional delivery</p>
            <Chips items={deliverySkills} />
          </div>
        </Tile>
      </div>
    </Section>
  );
}
