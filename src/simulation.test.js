import { graph } from "../data/graph";
import { createSimulation } from "./simulation";

function run(width, height, expandAll) {
  const ids = new Set(["me"]);
  graph.nodes.forEach((n) => { if (n.type === "group" || n.pinned || expandAll) ids.add(n.id); });
  const nodes = graph.nodes.filter((n) => ids.has(n.id));
  const edges = graph.edges.filter((e) => ids.has(e.source) && ids.has(e.target));
  nodes.forEach((n) => { delete n.x; delete n.y; });
  const sim = createSimulation();
  sim.setOptions({ animate: false, ambient: false });
  sim.setLayout({ width, height, cx: width / 2, cy: height / 2 });
  sim.setData(nodes, edges);
  sim.settle(400);
  return nodes;
}

test.each([[1200, 700, false], [1200, 700, true], [390, 520, false]])(
  "layout %ix%i (all nodes: %s) stays finite, in bounds and non-overlapping",
  (w, h, all) => {
    const nodes = run(w, h, all);
    nodes.forEach((a) => {
      expect(Number.isFinite(a.x) && Number.isFinite(a.y)).toBe(true);
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.x).toBeLessThanOrEqual(w);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeLessThanOrEqual(h);
      nodes.filter((b) => b !== a).forEach((b) => {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r);
      });
    });
  }
);

test("a dragged node follows the pointer and is released afterwards", () => {
  const nodes = run(1200, 700, false);
  const sim = createSimulation();
  sim.setOptions({ animate: false, ambient: false });
  const node = nodes.find((n) => n.id === "work");
  sim.setData(nodes, []);
  sim.dragStart(node);
  sim.dragMove(node, 300, 200);
  expect([node.x, node.y]).toEqual([300, 200]);
  sim.dragEnd(node);
  expect(node.fx).toBeNull();
});
