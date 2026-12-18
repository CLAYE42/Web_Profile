import React from "react";
import Grade from "./Grade";
import { education } from "../data/content";

function Row({ name, grade }) {
  return (
    <li className="transcript__row">
      <span>{name}</span>
      {grade && <Grade value={grade} />}
    </li>
  );
}

// Native <dialog>: focus trapping and Escape-to-close come from the browser.
export default function Transcript({ dialogRef }) {
  const { university, school } = education;
  const close = () => dialogRef.current && dialogRef.current.close();

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="transcript-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog__head">
        <h2 id="transcript-title">Full transcript</h2>
        <button type="button" className="btn" onClick={close}>
          Close
        </button>
      </div>
      <div className="dialog__body">
        <h3 className="transcript__heading">
          {university.institution} · {university.qualification}
        </h3>
        <p className="muted">
          {university.time} · {university.classification}
        </p>
        <p className="award">{university.award}</p>
        <div className="transcript__grid">
          {university.years.map((year) => (
            <section key={year.label}>
              <h4>{year.label}</h4>
              <ul className="transcript__list">
                {year.modules.map((m) => (
                  <Row key={m.name} {...m} />
                ))}
              </ul>
            </section>
          ))}
        </div>
        <h3 className="transcript__heading">
          {school.institution} · {school.qualification}
        </h3>
        <p className="muted">{school.time}</p>
        <div className="transcript__grid">
          {school.groups.map((group) => (
            <section key={group.label}>
              <h4>{group.label}</h4>
              <ul className="transcript__list">
                {group.items.map((item) => (
                  <Row key={item.name} {...item} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
