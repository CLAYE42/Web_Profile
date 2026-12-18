import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { deliverySkills, platforms } from "../data/content";

export default function Platforms() {
  return (
    <Tile id="platforms" className="t-platforms">
      <p className="eyebrow">Familiar with</p>
      <h2>Legal tech platforms</h2>
      <Chips items={platforms} strong />
      <h3>Solutions &amp; delivery</h3>
      <Chips items={deliverySkills} />
    </Tile>
  );
}
