import React from "react";
import Tile from "./Tile";
import { currentRole } from "../data/content";

export default function CurrentRole() {
  return (
    <Tile id="experience" className="t-role">
      <p className="eyebrow eyebrow--live">Now · {currentRole.time}</p>
      <h2>{currentRole.role}</h2>
      <p className="muted">{currentRole.company}</p>
      <p>{currentRole.summary}</p>
      <ul>
        {currentRole.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Tile>
  );
}
