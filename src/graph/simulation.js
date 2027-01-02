// src/graph/simulation.js
// A small force-directed layout engine, written from scratch (no dependencies).
// Forces: repulsion, link springs, gravity, hub grouping, collision, cursor attraction.
// It mutates x/y/vx/vy on the node objects and calls onTick() after each step.
// The React layer never re-renders per frame: onTick writes straight to the SVG.

const ALPHA_MIN = 0.004;
const ALPHA_DECAY = 1 - Math.pow(ALPHA_MIN, 1 / 300);
const VELOCITY_DECAY = 0.42;
const POINTER_RADIUS = 190;

export function createSimulation() {
  const opts = { ambient: true, pointer: true, animate: true, fps: 60 };
  let nodes = [];
  let links = [];
  let byId = new Map();
  let layout = { width: 800, height: 600, cx: 400, cy: 300, top: 70, bottom: 90, left: 24, right: 24 };
  let alpha = 1;
  let alphaTarget = 0;
  let raf = 0;
  let running = false;
  let paused = false;
  let lastFrame = 0;
  let pointer = null;
  let dragging = 0;
  let onTick = null;
  let zoom = 1; // below 1 when zoomed out, so the walls move out to the screen edges

  const walls = () => {
    const { cx, cy, width, height, left, right, top, bottom } = layout;
    return {
      x0: cx - (cx - left) / zoom, x1: cx + (width - right - cx) / zoom,
      y0: cy - (cy - top) / zoom, y1: cy + (height - bottom - cy) / zoom,
    };
  };

  // top-level hubs sit on a ring around "me"; everything deeper starts next to its parent
  const isTopHub = (n) => n.type === "group" && n.parent === "me";
  const scale = () => Math.max(0.55, Math.min(1.15, Math.min(layout.width, layout.height) / 640));
  const chargeOf = (n) => (n.type === "person" ? 2600 : isTopHub(n) ? 1500 : n.type === "group" ? 900 : 480);

  function updateTarget() {
    alphaTarget = dragging ? 0.3 : pointer && opts.pointer ? 0.03 : opts.ambient ? 0.01 : 0;
  }

  function spawn(node, index, count) {
    if (node.type === "person") {
      node.x = layout.cx;
      node.y = layout.cy;
    } else if (isTopHub(node)) {
      const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
      const radius = 0.3 * Math.min(layout.width - layout.left - layout.right, layout.height - layout.top - layout.bottom);
      node.x = layout.cx + Math.cos(angle) * radius;
      node.y = layout.cy + Math.sin(angle) * radius;
    } else {
      const parent = byId.get(node.parent);
      const angle = Math.random() * Math.PI * 2;
      const px = parent && typeof parent.x === "number" ? parent.x : layout.cx;
      const py = parent && typeof parent.y === "number" ? parent.y : layout.cy;
      node.x = px + Math.cos(angle) * 30;
      node.y = py + Math.sin(angle) * 30;
    }
    node.vx = 0;
    node.vy = 0;
  }

  function setData(nextNodes, edges) {
    const prev = new Set(nodes.map((n) => n.id));
    nodes = nextNodes;
    byId = new Map(nodes.map((n) => [n.id, n]));
    const hubs = nodes.filter(isTopHub);
    nodes.forEach((n) => {
      n.charge = chargeOf(n);
      n.fx = null;
      n.fy = null;
      if (!prev.has(n.id) || typeof n.x !== "number") spawn(n, hubs.indexOf(n), hubs.length);
    });
    const childCount = new Map();
    edges.forEach((e) => {
      if (e.kind === "tree") childCount.set(e.source, (childCount.get(e.source) || 0) + 1);
    });
    links = edges
      .map((e) => {
        const tree = e.kind === "tree";
        const kids = childCount.get(e.target) || 0;
        let dist = 190;
        if (tree) dist = e.source === "me" ? 150 : 70 + 7 * Math.sqrt(childCount.get(e.source) || 1);
        if (tree && kids) dist = Math.max(dist, 110);
        return { s: byId.get(e.source), t: byId.get(e.target), dist, strength: tree ? 0.3 : 0.02 };
      })
      .filter((l) => l.s && l.t);
  }

  function tick() {
    alpha += (alphaTarget - alpha) * ALPHA_DECAY;
    const spread = layout.spread || 1;
    const s = scale() * spread;
    const n = nodes.length;

    for (let i = 0; i < n; i += 1) {
      const a = nodes[i];
      const g = a.type === "person" ? 0.1 : spread > 1 ? 0.02 : 0.014;
      a.vx += (layout.cx - a.x) * g * alpha;
      a.vy += (layout.cy - a.y) * g * alpha;
      const parent = isTopHub(a) ? null : byId.get(a.parent);
      if (parent) {
        a.vx += (parent.x - a.x) * 0.02 * alpha;
        a.vy += (parent.y - a.y) * 0.02 * alpha;
      }
    }

    for (let i = 0; i < n; i += 1) {
      const a = nodes[i];
      for (let j = i + 1; j < n; j += 1) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 > 90000) continue;
        if (d2 < 1) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
          d2 = dx * dx + dy * dy + 0.01;
        }
        const f = (((a.charge + b.charge) / 2) * alpha * (spread > 1 ? 0.3 : 1)) / d2;
        a.vx -= dx * f;
        a.vy -= dy * f;
        b.vx += dx * f;
        b.vy += dy * f;
        const min = a.r + b.r + 16;
        const d = Math.sqrt(d2);
        if (d < min) {
          const push = ((min - d) / d) * 0.25;
          if (a.fx == null) { a.x -= dx * push; a.y -= dy * push; }
          if (b.fx == null) { b.x += dx * push; b.y += dy * push; }
        }
      }
    }

    for (let i = 0; i < links.length; i += 1) {
      const l = links[i];
      let dx = l.t.x + l.t.vx - l.s.x - l.s.vx;
      let dy = l.t.y + l.t.vy - l.s.y - l.s.vy;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = ((d - l.dist * s) / d) * alpha * l.strength;
      dx *= f;
      dy *= f;
      l.s.vx += dx * 0.5;
      l.s.vy += dy * 0.5;
      l.t.vx -= dx * 0.5;
      l.t.vy -= dy * 0.5;
    }

    if (pointer && opts.pointer) {
      for (let i = 0; i < n; i += 1) {
        const a = nodes[i];
        const dx = pointer.x - a.x;
        const dy = pointer.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < POINTER_RADIUS) {
          const fall = 1 - d / POINTER_RADIUS;
          a.vx += (dx / d) * fall * fall * 1.1;
          a.vy += (dy / d) * fall * fall * 1.1;
        }
      }
    }

    for (let i = 0; i < n; i += 1) {
      const a = nodes[i];
      if (a.fx != null) {
        a.x = a.fx;
        a.y = a.fy;
        a.vx = 0;
        a.vy = 0;
        continue;
      }
      if (opts.ambient) {
        a.vx += (Math.random() - 0.5) * 0.08;
        a.vy += (Math.random() - 0.5) * 0.08;
      }
      a.vx *= 1 - VELOCITY_DECAY;
      a.vy *= 1 - VELOCITY_DECAY;
      a.x += a.vx;
      a.y += a.vy;
      const w = walls();
      const minX = w.x0 + a.r;
      const maxX = w.x1 - a.r;
      const minY = w.y0 + a.r;
      const maxY = w.y1 - a.r;
      if (a.x < minX) { a.x = minX; a.vx = 0; } else if (a.x > maxX) { a.x = Math.max(minX, maxX); a.vx = 0; }
      if (a.y < minY) { a.y = minY; a.vy = 0; } else if (a.y > maxY) { a.y = Math.max(minY, maxY); a.vy = 0; }
    }
  }

  function frame(t) {
    raf = 0;
    if (paused) { running = false; return; }
    if (t - lastFrame < 1000 / opts.fps - 2) { raf = requestAnimationFrame(frame); return; }
    lastFrame = t;
    tick();
    if (onTick) onTick();
    updateTarget();
    if (alpha < ALPHA_MIN && alphaTarget === 0 && !dragging) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!opts.animate || running || paused || !nodes.length) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function settle(iterations = 200) {
    alpha = Math.max(alpha, 0.8);
    const target = alphaTarget;
    alphaTarget = 0;
    const ambient = opts.ambient;
    opts.ambient = false;
    for (let i = 0; i < iterations; i += 1) tick();
    opts.ambient = ambient;
    alphaTarget = target;
    if (onTick) onTick();
  }

  return {
    get nodes() { return nodes; },
    setOnTick(fn) { onTick = fn; },
    setOptions(next) { Object.assign(opts, next); updateTarget(); if (opts.animate) start(); },
    setData(nextNodes, edges) { setData(nextNodes, edges); if (onTick) onTick(); },
    setLayout(next) {
      layout = { ...layout, ...next };
      this.reheat(0.3);
    },
    reheat(a = 0.3) {
      updateTarget();
      if (!opts.animate) { settle(150); return; }
      alpha = Math.max(alpha, a);
      start();
    },
    setZoom(k) {
      const next = Math.min(1, k);
      if (next === zoom) return;
      zoom = next;
      this.reheat(0.4);
    },
    setPointer(x, y) { pointer = x == null ? null : { x, y }; updateTarget(); if (pointer) { alpha = Math.max(alpha, 0.05); start(); } },
    setPaused(value) { paused = value; if (!paused) start(); },
    dragStart(node) { dragging += 1; node.fx = node.x; node.fy = node.y; updateTarget(); this.reheat(0.3); },
    dragMove(node, x, y) {
      const w = walls();
      node.fx = Math.min(w.x1, Math.max(w.x0, x));
      node.fy = Math.min(w.y1, Math.max(w.y0, y));
      if (!opts.animate) { node.x = node.fx; node.y = node.fy; if (onTick) onTick(); } else start();
    },
    dragEnd(node) { dragging = Math.max(0, dragging - 1); node.fx = null; node.fy = null; updateTarget(); start(); },
    settle,
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; running = false; },
  };
}
