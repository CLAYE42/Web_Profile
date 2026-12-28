import React, { useEffect, useId, useState } from "react";
import Section from "./Section";
import Tile from "./Tile";
import { currentRole, earlierRoles } from "../data/content";

const roles = [currentRole, ...earlierRoles];

// one timeline entry per employer, with its roles stacked newest first
const employers = [...new Set(roles.map((r) => r.company))].map((company) => {
  const held = roles.filter((r) => r.company === company);
  const start = held[held.length - 1].time.split(" – ")[0];
  const end = held[0].time.split(" – ")[1] || held[0].time;
  return { company, roles: held, span: `${start} – ${end}` };
});

function Role({ role, startOpen }) {
  const [open, setOpen] = useState(startOpen);
  const listId = useId();
  return (
    <li className="role">
      <h4>{role.role}</h4>
      <p className="muted role__time">{role.time}</p>
      <p>{role.summary}</p>
      <button type="button" className="link-btn" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((v) => !v)}>
        {open ? "Hide" : "Show"} responsibilities
      </button>
      <ul id={listId} hidden={!open}>
        {role.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </li>
  );
}

function Employer({ employer }) {
  return (
    <li className="timeline__item">
      <p className="timeline__date">{employer.span}</p>
      <Tile className="timeline__card">
        <h3>{employer.company}</h3>
        <ol className="roles">
          {employer.roles.map((role) => (
            <Role key={role.role} role={role} startOpen={role === currentRole} />
          ))}
        </ol>
      </Tile>
    </li>
  );
}

export default function Experience() {
  const [showEarlier, setShowEarlier] = useState(false);
  const current = employers.filter((e) => e.company === currentRole.company);
  const earlier = employers.filter((e) => e.company !== currentRole.company);

  // the graph's "See in full below" opens the earlier jobs before scrolling to them
  useEffect(() => {
    const onReveal = (e) => {
      if (e.detail === "earlier") setShowEarlier(true);
    };
    window.addEventListener("reveal-section", onReveal);
    return () => window.removeEventListener("reveal-section", onReveal);
  }, []);

  return (
    <Section id="experience" title="Experience" eyebrow="Career so far">
      <ol className="timeline">
        {current.map((e) => (
          <Employer key={e.company} employer={e} />
        ))}
      </ol>
      <div id="earlier" className="earlier">
        <button type="button" className="btn" aria-expanded={showEarlier} aria-controls="earlier-list" onClick={() => setShowEarlier((v) => !v)}>
          {showEarlier ? "Hide" : "Show"} earlier experience
        </button>
        <ol id="earlier-list" className="timeline" hidden={!showEarlier}>
          {earlier.map((e) => (
            <Employer key={e.company} employer={e} />
          ))}
        </ol>
      </div>
    </Section>
  );
}
