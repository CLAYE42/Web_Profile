import React from "react";

// A wrapping row of chips. strong = filled, otherwise outlined.
export default function Chips({ items, strong = false }) {
  return (
    <ul className="chips">
      {items.map((item) => (
        <li key={item} className={`chip${strong ? " chip--strong" : ""}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}
