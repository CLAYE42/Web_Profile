import React from "react";
import Section from "./Section";
import { platforms, platformLink } from "../data/content";

export default function Platforms() {
  return (
    <Section id="platforms" title="Legal Tech Platforms" eyebrow="Familiar with" alt>
      <ul className="chips chips--large">
        {platforms.map((platform) => {
          const link = platformLink(platform);
          return (
            <li key={platform.name} className="chip chip--strong">
              {link ? (
                <a href={link.url} target="_blank" rel="noopener noreferrer">{platform.name}</a>
              ) : (
                platform.name
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
