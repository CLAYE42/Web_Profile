import React from "react";
import { graph } from "../../data/graph";

// One node and, below it, its children (any depth).
function Branch({ node, onSelect }) {
  const kids = graph.nodes.filter((n) => n.parent === node.id);
  return (
    <li>
      <button type="button" className="link-btn" onClick={() => onSelect(node.id)}>{node.label}</button>
      {node.meta && <span className="muted"> · {node.meta}</span>}
      {kids.length > 0 && (
        <ul>
          {kids.map((kid) => <Branch key={kid.id} node={kid} onSelect={onSelect} />)}
        </ul>
      )}
    </li>
  );
}

// Plain outline of the same graph: for screen readers, quick scanning and anyone who
// would rather not play with nodes. Selecting an item opens the same detail panel.
export default function GraphList({ onSelect }) {
  const hubs = graph.nodes.filter((n) => n.parent === "me");
  return (
    <div className="graph-list">
      <ul>
        {hubs.map((hub) => (
          <li key={hub.id}>
            <h3>{hub.label}</h3>
            <p className="muted">{hub.summary}</p>
            <ul>
              {graph.nodes.filter((n) => n.parent === hub.id).map((n) => (
                <Branch key={n.id} node={n} onSelect={onSelect} />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
