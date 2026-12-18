import React from "react";

// Base surface for every bento tile. The pointer hook finds tiles by the "tile" class.
// tilt: opt in to the 3D tilt effect (use on non-text-heavy tiles).
export default function Tile({ id, className = "", tilt = false, children }) {
  return (
    <section id={id} className={`tile ${className}`} data-tilt={tilt ? "" : undefined}>
      {children}
    </section>
  );
}
