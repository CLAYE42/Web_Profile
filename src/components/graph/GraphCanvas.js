import React, { useCallback, useEffect, useImperativeHandle, useRef } from "react";
import Shape from "../../hooks/nodeShapes";
import { graph, TYPE_LABELS } from "../../data/graph";

// Nodes have no position until the simulation has placed them (just after first render).
const num = (v) => (Number.isFinite(v) ? v : 0);

// The SVG graph. React renders structure and classes; the simulation moves things by writing
// transforms straight to the DOM (see place()), so there are no re-renders per frame.
export default function GraphCanvas({
  ref, sim, nodes, edges, expanded, focusId, focusSet, selectedId, matchIds, onSelect, onHover, onInteract,
}) {
  const svgRef = useRef(null);
  const viewRef = useRef(null);
  const view = useRef({ x: 0, y: 0, k: 1 });
  const base = useRef({ x: 0, y: 0, k: 1 });
  const els = useRef({ nodes: new Map(), edges: new Map() });
  const live = useRef({ nodes, edges, active: new Set() });
  const drag = useRef(null);
  const pan = useRef(null);
  const suppressClick = useRef(false);

  live.current.nodes = nodes;
  live.current.edges = edges;

  const applyView = () => {
    const v = view.current;
    sim.setZoom(v.k);
    if (viewRef.current) viewRef.current.setAttribute("transform", `translate(${v.x} ${v.y}) scale(${v.k})`);
  };

  const place = useCallback(() => {
    const { nodes: ns, edges: es, active } = live.current;
    ns.forEach((n) => {
      const el = els.current.nodes.get(n.id);
      if (el && Number.isFinite(n.x)) el.setAttribute("transform", `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
    });
    es.forEach((e) => {
      const g = els.current.edges.get(e.id);
      if (!g) return;
      const a = graph.byId.get(e.source);
      const b = graph.byId.get(e.target);
      if (!Number.isFinite(a.x) || !Number.isFinite(b.x)) return;
      const line = g.firstChild;
      line.setAttribute("x1", a.x.toFixed(1));
      line.setAttribute("y1", a.y.toFixed(1));
      line.setAttribute("x2", b.x.toFixed(1));
      line.setAttribute("y2", b.y.toFixed(1));
      if (active.has(e.id)) {
        g.lastChild.setAttribute("x", ((a.x + b.x) / 2).toFixed(1));
        g.lastChild.setAttribute("y", ((a.y + b.y) / 2).toFixed(1));
      }
    });
  }, []);

  useEffect(() => {
    sim.setOnTick(place);
    place();
    return () => sim.setOnTick(null);
  }, [sim, place]);

  const toGraph = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    const v = view.current;
    return { x: (e.clientX - r.left - v.x) / v.k, y: (e.clientY - r.top - v.y) / v.k };
  };

  // Zooming always brings the central node back to the middle of the usable screen.
  const zoomAround = (factor) => {
    const v = view.current;
    const k = Math.min(2.5, Math.max(0.25, v.k * factor));
    const me = graph.byId.get("me");
    const b = base.current;
    // the usable centre is the point that the base view leaves in place
    const r = svgRef.current.getBoundingClientRect();
    const cx = b.k < 1 ? b.x / (1 - b.k) : r.width / 2;
    const cy = b.k < 1 ? b.y / (1 - b.k) : r.height / 2;
    v.k = k;
    v.x = cx - num(me.x) * k;
    v.y = cy - num(me.y) * k;
    applyView();
  };

  useImperativeHandle(ref, () => ({
    zoomBy: zoomAround,
    fit(k, cx, cy) {
      base.current = { x: cx * (1 - k), y: cy * (1 - k), k };
      view.current = { ...base.current };
      applyView();
    },
    reset() {
      view.current = { ...base.current };
      applyView();
    },
  }));

  // Ctrl/Cmd + wheel zooms; a plain wheel scrolls the page as normal.
  useEffect(() => {
    const svg = svgRef.current;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoomAround(e.deltaY < 0 ? 1.12 : 1 / 1.12);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);

  // A finger that starts on a node drags it; anywhere else still scrolls the page.
  useEffect(() => {
    const svg = svgRef.current;
    const hold = (e) => {
      if (e.target.closest(".node") && e.cancelable) e.preventDefault();
    };
    svg.addEventListener("touchmove", hold, { passive: false });
    return () => svg.removeEventListener("touchmove", hold);
  }, []);

  // node dragging (mouse, pen and touch)
  const onNodeDown = (e, node) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    e.stopPropagation();
    drag.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toGraph(e);
    drag.current = { pointer: e.pointerId, node, sx: e.clientX, sy: e.clientY, moved: false, ox: node.x - p.x, oy: node.y - p.y };
    sim.dragStart(node);
  };
  const onNodeMove = (e) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < (e.pointerType === "touch" ? 8 : 4)) return;
    if (!d.moved && onInteract) onInteract(d.node.id); // dragging a node outside the filter clears it
    d.moved = true;
    const p = toGraph(e);
    sim.dragMove(d.node, p.x + d.ox, p.y + d.oy);
  };
  const onNodeUp = (e) => {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    suppressClick.current = d.moved;
    sim.dragEnd(d.node);
  };

  // background: drag to pan (mouse), click to clear selection
  const onBgDown = (e) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pan.current = { pointer: e.pointerId, sx: e.clientX, sy: e.clientY, vx: view.current.x, vy: view.current.y, moved: false };
  };
  const onBgMove = (e) => {
    const p = pan.current;
    if (!p || p.pointer !== e.pointerId) return;
    const dx = e.clientX - p.sx;
    const dy = e.clientY - p.sy;
    if (!p.moved && Math.hypot(dx, dy) < 4) return;
    p.moved = true;
    view.current.x = p.vx + dx;
    view.current.y = p.vy + dy;
    applyView();
  };
  const onBgUp = (e) => {
    const p = pan.current;
    if (!p || p.pointer !== e.pointerId) return;
    pan.current = null;
    if (!p.moved) onSelect(null);
  };

  const onSvgMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const p = toGraph(e);
    sim.setPointer(p.x, p.y);
  };

  const active = new Set();
  edges.forEach((e) => {
    if (focusId && (e.source === focusId || e.target === focusId)) active.add(e.id);
  });
  live.current.active = active;

  return (
    <svg
      ref={svgRef}
      className="graph"
      width="100%"
      height="100%"
      role="group"
      aria-label="Interactive knowledge graph. Use Tab to move between nodes and Enter to open one."
      onPointerMove={onSvgMove}
      onPointerLeave={() => sim.setPointer(null)}
    >
      <rect className="graph__bg" width="100%" height="100%" onPointerDown={onBgDown} onPointerMove={onBgMove} onPointerUp={onBgUp} />
      <g ref={viewRef} className="graph__view">
        <g className="graph__edges">
          {edges.map((e) => {
            const a = graph.byId.get(e.source);
            const b = graph.byId.get(e.target);
            const isActive = active.has(e.id);
            const cls = ["edge", `edge--${e.kind}`, isActive && "is-active", focusSet && !isActive && "is-dim"].filter(Boolean).join(" ");
            return (
              <g key={e.id} className={cls} ref={(el) => { if (el) els.current.edges.set(e.id, el); else els.current.edges.delete(e.id); }}>
                <line x1={num(a.x)} y1={num(a.y)} x2={num(b.x)} y2={num(b.y)} />
                <text className="edge__label" x={(num(a.x) + num(b.x)) / 2} y={(num(a.y) + num(b.y)) / 2}>{e.predicate.replace(/_/g, " ")}</text>
              </g>
            );
          })}
        </g>
        <g className="graph__nodes">
          {nodes.map((n) => {
            const expandable = n.expandable;
            const open = expanded.has(n.id);
            // hovering or selecting takes priority over the filter, so highlighting still works while filtered
            const dim = focusSet ? !focusSet.has(n.id) : Boolean(matchIds && !matchIds.has(n.id) && n.id !== "me");
            const cls = ["node", selectedId === n.id && "is-selected", focusId === n.id && "is-focus", dim && "is-dim", matchIds && matchIds.has(n.id) && "is-match"].filter(Boolean).join(" ");
            const activate = () => {
              if (suppressClick.current) { suppressClick.current = false; return; }
              onSelect(n.id);
            };
            return (
              <g
                key={n.id}
                ref={(el) => { if (el) els.current.nodes.set(n.id, el); else els.current.nodes.delete(n.id); }}
                className={cls}
                data-type={n.type}
                transform={`translate(${num(n.x).toFixed(1)} ${num(n.y).toFixed(1)})`}
                tabIndex={0}
                role="button"
                aria-label={`${n.label}, ${TYPE_LABELS[n.type]}${expandable ? (open ? ", expanded" : ", collapsed") : ""}`}
                aria-expanded={expandable ? open : undefined}
                onClick={activate}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(n.id); } }}
                onPointerDown={(e) => onNodeDown(e, n)}
                onPointerMove={onNodeMove}
                onPointerUp={onNodeUp}
                onPointerCancel={onNodeUp}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") onHover(n.id); }}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(n.id)}
                onBlur={() => onHover(null)}
              >
                <g className="node__body">
                  <circle className="node__halo" r={n.r + 9} />
                  <Shape type={n.type} r={n.r} />
                  {n.type === "person" && <text className="node__initials">EC</text>}
                  {expandable && <text className="node__badge">{open ? "−" : `+${n.count}`}</text>}
                  <text className={`node__label${n.type === "person" ? " node__label--me" : ""}`} y={n.r + 15}>{n.label}</text>
                </g>
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
}
