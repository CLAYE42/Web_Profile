import React, { useRef } from "react";
import Tile from "./Tile";
import Grade from "./Grade";
import Transcript from "./Transcript";
import { education } from "../data/content";

export default function Education() {
  const dialogRef = useRef(null);
  const { university, school } = education;

  return (
    <Tile id="education" className="t-edu">
      <p className="eyebrow">{university.time}</p>
      <h2>Education</h2>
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
      <h3>{school.institution}</h3>
      <p className="muted">
        {school.qualification} · {school.time}
      </p>
      <button type="button" className="btn btn--primary" data-magnetic onClick={() => dialogRef.current.showModal()}>
        View full transcript
      </button>
      <Transcript dialogRef={dialogRef} />
    </Tile>
  );
}
