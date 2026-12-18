import React from "react";
import { graph } from "../../data/graph";

// Plain outline of the same graph: for screen readers, quick scanning and anyone who
// would rather not play with nodes. Selecting an item opens the same detail panel.
export default function GraphList({ onSelect }) {
  const hubs = graph.nodes.filter((n) => n.type === "group");
  return (
    <div className="graph-list">
      <ul>
        {hubs.map((hub) => (
          <li key={hub.id}>
            <h3>{hub.label}</h3>
            <p className="muted">{hub.summary}</p>
            <ul>
              {graph.nodes.filter((n) => n.parent === hub.id).map((n) => (
                <li key={n.id}>
                  <button type="button" className="link-btn" onClick={() => onSelect(n.id)}>{n.label}</button>
                  {n.meta && <span className="muted"> · {n.meta}</span>}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
