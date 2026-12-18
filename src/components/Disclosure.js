import React, { useId, useState } from "react";
import { FaChevronDown } from "react-icons/fa";

// Accessible expander. The panel animates height with CSS grid rows (0fr -> 1fr)
// and is inert while closed so hidden links can't be tabbed to.
export default function Disclosure({ title, hint, children }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={`disclosure${open ? " is-open" : ""}`}>
      <h2 className="disclosure__title">
        <button
          type="button"
          className="disclosure__btn"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <span>
            {title}
            {hint && <small className="muted">{hint}</small>}
          </span>
          <FaChevronDown aria-hidden="true" />
        </button>
      </h2>
      <div id={panelId} className="disclosure__panel" inert={!open}>
        <div className="disclosure__inner">{children}</div>
      </div>
    </div>
  );
}
