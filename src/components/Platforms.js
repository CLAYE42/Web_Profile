import React from "react";
import Tile from "./Tile";
import Chips from "./Chips";
import { deliverySkills, platforms, platformLink } from "../data/content";

export default function Platforms() {
  return (
    <Tile id="platforms" className="t-platforms">
      <p className="eyebrow">Familiar with</p>
      <h2>Legal Tech Platforms</h2>
      <ul className="chips">
        {platforms.map((platform) => {
          const link = platformLink(platform);
          return (
            <li key={platform.name} className="chip chip--strong">
              {link ? (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={link.label}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  {platform.name}
                </a>
              ) : (
                platform.name
              )}
            </li>
          );
        })}
      </ul>
      <h3>Professional delivery</h3>
      <Chips items={deliverySkills} />
    </Tile>
  );
}
