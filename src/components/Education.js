import React, { useRef } from "react";
import Section from "./Section";
import Tile from "./Tile";
import Grade from "./Grade";
import Transcript from "./Transcript";
import { education } from "../data/content";

export default function Education() {
  const dialogRef = useRef(null);
  const { university, school } = education;
  const certificate = school.groups.find((g) => g.certificate);
  const levels = school.groups.filter((g) => g !== certificate);

  return (
    <Section id="education" title="Education" eyebrow="School and university">
      <button type="button" className="btn btn--primary transcript-btn" data-magnetic onClick={() => dialogRef.current.showModal()}>
              View full transcript
            </button>
      <ol className="timeline">
        <li className="timeline__item">
          <p className="timeline__date">{university.time}</p>
          <Tile className="timeline__card">
            <h3>{university.institution}</h3>
            <p>
              {university.qualification}
              <br />
              <strong>{university.classification}</strong>
            </p>
            <p className="award">{university.award}</p>
            <ul className="transcript__list transcript__list--inline">
              {university.headline.map((m) => (
                <li key={m.name} className="transcript__row">
                  <span>{m.name}</span>
                  <Grade value={m.grade} />
                </li>
              ))}
            </ul>
          </Tile>
        </li>
        <li className="timeline__item">
          <p className="timeline__date">{school.time}</p>
          <Tile className="timeline__card">
            <h3>{school.institution}</h3>
            <p className="muted">{school.qualification}</p>
            {certificate && <p>{certificate.items[0].name} (via {certificate.label})</p>}
            <ul>
              {levels.map((level) => (
                <li key={level.label}>
                  <strong>{level.label}:</strong> {level.items.map((i) => `${i.name} (${i.grade})`).join(", ")}
                </li>
              ))}
            </ul>
          </Tile>
        </li>
      </ol>
      <Transcript dialogRef={dialogRef} />
    </Section>
  );
}
