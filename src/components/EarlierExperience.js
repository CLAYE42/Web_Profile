import React from "react";
import Tile from "./Tile";
import Disclosure from "./Disclosure";
import { earlierRoles } from "../data/content";

export default function EarlierExperience() {
  return (
    <Tile id="earlier" className="t-earlier">
      <Disclosure title="Earlier experience" hint="Legal Tech Support Analyst · Sanandaf UK · Carey Hughes Solicitors">
        <div className="earlier">
          {earlierRoles.map((role) => (
            <article key={`${role.company}-${role.role}`} className="earlier__item">
              <header>
                <h3>
                  {role.role}, {role.company}
                </h3>
                <p className="muted">{role.time}</p>
              </header>
              <p>{role.summary}</p>
              <ul>
                {role.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Disclosure>
    </Tile>
  );
}
