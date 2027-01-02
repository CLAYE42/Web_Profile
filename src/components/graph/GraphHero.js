import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  FaChevronDown, FaCompressArrowsAlt, FaExpandArrowsAlt, FaList, FaMinus, FaPlus, FaProjectDiagram, FaRedoAlt, FaSearch,
} from "react-icons/fa";
import GraphCanvas from "./GraphCanvas";
import GraphList from "./GraphList";
import DetailPanel from "./DetailPanel";
import useForceGraph from "../../hooks/useForceGraph";
import { graph, LEGEND, TYPE_LABELS } from "../../data/graph";
import { profile } from "../../data/content";

const PANEL_WIDTH = 400;

export default function GraphHero() {
  const heroRef = useRef(null);
  const fitted = useRef("");
  const canvasRef = useRef(null);
  const sim = useForceGraph(heroRef);

  const [size, setSize] = useState({ width: 1000, height: 640 });
  const [expanded, setExpanded] = useState(() => new Set());
  const [selectedId, setSelectedId] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const [listView, setListView] = useState(false);

  const narrow = size.width < 700; // phones: only the path to a node stays open
  const wide = size.width >= 900; // below this the detail panel is a bottom sheet and the controls sit in a row
  const panelOpen = Boolean(selectedId);

  // size
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    const read = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setSize({ width: Math.round(r.width), height: Math.round(r.height) });
    };
    read();
    if (!("ResizeObserver" in window)) {
      window.addEventListener("resize", read);
      return () => window.removeEventListener("resize", read);
    }
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // visible nodes: me, the top-level hubs, pinned highlights, and the children of expanded nodes
  const { nodes, edges } = useMemo(() => {
    const ids = graph.visibleIds(expanded);
    return {
      nodes: graph.nodes.filter((n) => ids.has(n.id)),
      edges: graph.edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
    };
  }, [expanded]);

  // layout: leave room for the toolbar, the left-hand controls, the caption and the detail panel
  useLayoutEffect(() => {
    const top = wide ? 84 : 130; // phones: the caption sits at the top
    const bottom = wide ? 96 : 80; // phones: search bar. The details pop-up never resizes the graph.
    const right = wide ? (panelOpen ? PANEL_WIDTH + 40 : 48) : 60;
    const left = wide ? 76 : 16;
    // Phones: lay the graph out on a canvas f times larger, then zoom out to match, so it uses the whole screen.
    const f = wide ? 1 : Math.min(2.6, Math.max(1.3, Math.sqrt(nodes.length / 14)));
    const cx = (left + size.width - right) / 2;
    const cy = (top + size.height - bottom) / 2;
    const key = `${f.toFixed(2)}|${size.width}|${size.height}|${listView}`;
    if (canvasRef.current && fitted.current !== key) {
      fitted.current = key;
      canvasRef.current.fit(1 / f, cx, cy);
    }
    sim.setLayout({
      width: size.width,
      height: size.height,
      spread: f,
      top, bottom, left, right,
      cx: (left + size.width - right) / 2,
      cy: (top + size.height - bottom) / 2,
    });
  }, [sim, size, wide, panelOpen, nodes.length, listView]);

  useLayoutEffect(() => {
    sim.setData(nodes, edges);
    sim.reheat(0.6);
  }, [sim, nodes, edges]);

  // close the filters on a tap anywhere outside the search area
  useEffect(() => {
    if (!filtersOpen) return undefined;
    const onDown = (e) => {
      if (e.target.closest(".graph-toolbar")) return;
      setFiltersOpen(false);
      if (document.activeElement) document.activeElement.blur();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [filtersOpen]);

  // phones: lift the search bar above the on-screen keyboard and keep the graph in place
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    const el = heroRef.current;
    if (!typing || wide || !vv) return undefined;
    const lift = () => {
      window.scrollTo(0, 0);
      el.style.setProperty("--kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    };
    lift();
    // iOS can move the page after the keyboard has opened, so check again shortly after
    const timers = [100, 400].map((ms) => window.setTimeout(lift, ms));
    vv.addEventListener("resize", lift);
    vv.addEventListener("scroll", lift);
    return () => {
      timers.forEach(window.clearTimeout);
      vv.removeEventListener("resize", lift);
      vv.removeEventListener("scroll", lift);
      el.style.removeProperty("--kb");
    };
  }, [typing, wide]);

  // Tapping a parent node opens or closes its children; a double tap also shows its details.
  const lastTap = useRef({ id: null, at: 0 });
  const tapNode = (id) => {
    const node = id && graph.byId.get(id);
    if (!node || !node.expandable) { select(id); return; }
    const now = Date.now();
    const double = lastTap.current.id === id && now - lastTap.current.at < 400;
    lastTap.current = { id: double ? null : id, at: now };
    setFiltersOpen(false);
    leaveFilter(id);
    reveal(id);
    if (double) {
      setExpanded((prev) => new Set([...prev, id]));
      setOpenCount((c) => c + 1);
      setSelectedId(id);
    } else {
      toggle(id);
      setSelectedId(null);
    }
  };

  // drop the legend filter and the search, so nothing stays dimmed
  const clearFilters = useCallback(() => {
    setFilterType(null);
    setQuery("");
  }, []);

  // Expand whatever is needed for a node to be on screen (only if it isn't already).
  // On narrow screens only the path to the node stays open, so the graph never gets crowded.
  const reveal = useCallback((id) => {
    setExpanded((prev) => {
      if (graph.visibleIds(prev).has(id)) return prev;
      const need = graph.ancestors(id);
      return new Set(narrow ? need : [...prev, ...need]);
    });
  }, [narrow]);

  // Open or close a node's children.
  const toggle = useCallback((id) => {
    setExpanded((prev) => {
      if (prev.has(id)) {
        const next = new Set(prev);
        next.delete(id);
        return next;
      }
      if (narrow) return new Set([...graph.ancestors(id), id]);
      return new Set([...prev, id]);
    });
  }, [narrow]);

  useEffect(() => {
    if (selectedId && !nodes.some((n) => n.id === selectedId)) setSelectedId(null);
  }, [nodes, selectedId]);

  // search and legend filter
  const q = query.trim().toLowerCase();
  const matchIds = useMemo(() => {
    if (!q && !filterType) return null;
    const ids = new Set();
    graph.nodes.forEach((n) => {
      if (n.type === "group" || n.type === "person") return;
      if ((!filterType || n.type === filterType) && (!q || n.label.toLowerCase().includes(q))) ids.add(n.id);
    });
    return ids;
  }, [q, filterType]);

  // show the matches: expand everything above them
  useEffect(() => {
    if (!matchIds || matchIds.size === 0 || (matchIds.size > 14 && !filterType)) return;
    setExpanded((prev) => {
      const next = new Set(prev);
      matchIds.forEach((id) => graph.ancestors(id).forEach((a) => next.add(a)));
      return next.size === prev.size ? prev : next;
    });
  }, [matchIds, filterType]);

  // Moving on to something outside the filtered set (another node, or the background) clears the filter.
  const leaveFilter = useCallback((id) => {
    if (matchIds && !matchIds.has(id)) clearFilters();
  }, [matchIds, clearFilters]);

  const select = useCallback((id) => {
    setFiltersOpen(false);
    setOpenCount((c) => c + 1);
    if (!id) { clearFilters(); setSelectedId(null); return; }
    const node = graph.byId.get(id);
    if (!node) return;
    leaveFilter(id);
    reveal(id);
    if (node.expandable) toggle(id);
    setSelectedId(id);
  }, [clearFilters, leaveFilter, reveal, toggle]);

  // the expand and collapse buttons move one level at a time
  const deeper = graph.nextExpansion(expanded);
  const shallower = graph.previousExpansion(expanded);
  const showLevel = (next) => {
    if (!next) return;
    clearFilters();
    setExpanded(next);
  };

  // full reset: everything closed, no filter or selection, zoom and position restored
  const resetAll = () => {
    clearFilters();
    setSelectedId(null);
    setHoverId(null);
    setExpanded(new Set());
    if (canvasRef.current) canvasRef.current.reset();
  };

  const onSearchKey = (e) => {
    if (e.key !== "Enter") return;
    e.target.blur();
    setFiltersOpen(false);
    if (matchIds && matchIds.size) select([...matchIds][0]);
  };

  // highlight the neighbourhood of whatever is hovered or selected
  const focusId = hoverId || selectedId;
  const focusSet = useMemo(
    () => (focusId ? new Set([focusId, ...graph.neighbours(focusId).map((c) => c.node.id)]) : null),
    [focusId]
  );

  const jump = (section) => {
    const el = document.getElementById(section);
    if (!el) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const toggleType = (type) => setFilterType((t) => (t === type ? null : type));
  const total = graph.nodes.length;

  return (
    <section
      id="home"
      ref={heroRef}
      className={`hero-graph${panelOpen ? " has-panel" : ""}${listView ? " is-list" : ""}`}
      aria-label="Knowledge graph of Erlend Clay"
      onKeyDown={(e) => { if (e.key === "Escape") { setSelectedId(null); clearFilters(); } }}
    >
      {listView ? <GraphList onSelect={select} /> : (
        <GraphCanvas
          ref={canvasRef}
          sim={sim}
          nodes={nodes}
          edges={edges}
          expanded={expanded}
          focusId={focusId}
          focusSet={focusSet}
          selectedId={selectedId}
          matchIds={matchIds}
          onSelect={tapNode}
          onHover={setHoverId}
          onInteract={leaveFilter}
        />
      )}

      <div className="hero-overlay">
        <div className="graph-toolbar">
          <label className="search">
            <FaSearch aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder="Search the graph"
              aria-label="Search the graph"
              onFocus={() => { setQuery(""); setFiltersOpen(true); setTyping(true); }}
              onBlur={() => setTyping(false)}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
            />
          </label>
          <div className={`filters${filtersOpen ? " is-open" : ""}`}>
          {LEGEND.map((type) => (
            <button
              key={type}
              type="button"
              className="legend-chip"
              data-type={type}
              aria-pressed={filterType === type}
              onClick={() => { toggleType(type); setFiltersOpen(false); }}
            >
              <span className="legend-chip__dot" aria-hidden="true" />
              {TYPE_LABELS[type]}
            </button>
          ))}
          </div>
        </div>

        {!listView && (
          <div className="graph-controls">
            <button type="button" className="icon-btn" aria-label="Zoom in" onClick={() => canvasRef.current && canvasRef.current.zoomBy(1.25)}><FaPlus aria-hidden="true" /></button>
            <button type="button" className="icon-btn" aria-label="Zoom out" onClick={() => canvasRef.current && canvasRef.current.zoomBy(0.8)}><FaMinus aria-hidden="true" /></button>
            <button type="button" className="icon-btn" aria-label="Show next level" disabled={!deeper} onClick={() => showLevel(deeper)}>
              <FaExpandArrowsAlt aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" aria-label="Hide last level" disabled={!shallower} onClick={() => showLevel(shallower)}>
              <FaCompressArrowsAlt aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" aria-label="Reset graph" onClick={resetAll}><FaRedoAlt aria-hidden="true" /></button>
          </div>
        )}

        <div className="graph-view-toggle">
          <button type="button" className="icon-btn icon-btn--text" aria-pressed={listView} onClick={() => setListView((v) => !v)}>
            {listView ? <><FaProjectDiagram aria-hidden="true" /> Graph</> : <><FaList aria-hidden="true" /> List</>}
          </button>
        </div>

        <div className="hero-caption">
          <p className="hero-caption__name">{profile.name}</p>
          <p className="hero-caption__role">{profile.title} at {profile.employer}</p>
          <p className="hero-caption__location muted">{profile.location}</p>
          <p className="muted hero-caption__hint">
            <span className="hint--mouse">Click to expand, double click for details.</span>
            <span className="hint--touch">Tap to expand, double tap for details.</span>
          </p>
        </div>

        <a className="scroll-cue" href="#about">
          Full profile <FaChevronDown aria-hidden="true" />
        </a>
        <p className="sr-only" aria-live="polite">Showing {nodes.length} of {total} nodes.</p>
      </div>

      {panelOpen && (
        <DetailPanel
          nodeId={selectedId}
          openCount={openCount}
          onClose={() => setSelectedId(null)}
          onNavigate={select}
          onJump={(section) => { if (narrow) setSelectedId(null); jump(section); }}
        />
      )}
    </section>
  );
}
