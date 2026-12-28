import React from "react";

// A full-width horizontal band with its own heading. `alt` gives it the tinted background.
export default function Section({ id, title, eyebrow, alt = false, children }) {
  return (
    <section id={id} className={`band${alt ? " band--alt" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="container">
        <header className="band__head">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={`${id}-title`}>{title}</h2>
        </header>
        {children}
      </div>
    </section>
  );
}
