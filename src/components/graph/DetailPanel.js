import React, { useEffect, useRef, useState } from "react";
import { FaChevronDown, FaTimes } from "react-icons/fa";
import { graph, TYPE_LABELS } from "../../data/graph";

const words = (predicate) => predicate.replace(/_/g, " ");

// Docked card on desktop, bottom sheet on mobile (CSS decides). Non-modal, so the graph
// stays visible. Connections are shown as triplets (subject, predicate, object), hidden until
// asked for, and the other node in each one is a button that walks the graph.
export default function DetailPanel({ nodeId, onClose, onNavigate, onJump }) {
  const ref = useRef(null);
  const [showConnections, setShowConnections] = useState(false);
  const node = graph.byId.get(nodeId);
  const connections = graph.neighbours(nodeId);

  useEffect(() => {
    if (ref.current) ref.current.focus({ preventScroll: true });
    setShowConnections(false);
  }, [nodeId]);

  if (!node) return null;

  return (
    <aside ref={ref} className="detail" aria-labelledby="detail-title" tabIndex={-1}>
      <button type="button" className="icon-btn detail__close" onClick={onClose} aria-label="Close details">
        <FaTimes aria-hidden="true" />
      </button>
      <p className="detail__type" data-type={node.type}>
        <span className="detail__dot" aria-hidden="true" />
        {TYPE_LABELS[node.type]}
        {node.meta ? ` · ${node.meta}` : ""}
      </p>
      <h2 id="detail-title">{node.label}</h2>
      {node.award && <p className="award">{node.award}</p>}
      <p>{node.summary}</p>
      {node.points.length > 0 && (
        <ul>
          {node.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {node.links.length > 0 && (
        <p className="detail__links">
          {node.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </p>
      )}
      {node.section && (
        <button type="button" className="btn" onClick={() => onJump(node.section)}>
          See in full below <FaChevronDown aria-hidden="true" />
        </button>
      )}
      <h3>
        <button
          type="button"
          className="link-btn"
          aria-expanded={showConnections}
          aria-controls="detail-connections"
          onClick={() => setShowConnections((v) => !v)}
        >
          {showConnections ? "Hide" : "Show"} connections ({connections.length})
        </button>
      </h3>
      {showConnections && (
        <ul id="detail-connections" className="detail__conns">
          {connections.map((c) => (
            <li key={`${c.direction}-${c.predicate}-${c.node.id}`}>
              {c.direction === "out" ? (
                <>
                  <span>{node.label}</span>
                  <span className="detail__pred">{words(c.predicate)}</span>
                  <button type="button" className="link-btn" onClick={() => onNavigate(c.node.id)}>{c.node.label}</button>
                </>
              ) : (
                <>
                  <button type="button" className="link-btn" onClick={() => onNavigate(c.node.id)}>{c.node.label}</button>
                  <span className="detail__pred">{words(c.predicate)}</span>
                  <span>{node.label}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
