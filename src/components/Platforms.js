import React from "react";
import Tile from "./Tile";
import { platforms, platformLink } from "../data/content";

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
    </Tile>
  );
}
