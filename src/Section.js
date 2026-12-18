import React from "react";

// Shared layout: a label column on the left, content on the right.
export default function Section({ id, title, children }) {
  return (
    <section id={id} className="section">
      <div className="section__label">
        <h2>{title}</h2>
      </div>
      <div className="section__body">{children}</div>
    </section>
  );
}
