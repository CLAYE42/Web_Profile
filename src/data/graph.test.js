import { graph } from "./graph";

test("every edge points at real nodes and ids are unique", () => {
  const ids = new Set(graph.nodes.map((n) => n.id));
  expect(ids.size).toBe(graph.nodes.length);
  graph.edges.forEach((e) => {
    expect(ids.has(e.source)).toBe(true);
    expect(ids.has(e.target)).toBe(true);
  });
});

test("every node except me hangs off a hub", () => {
  graph.nodes.filter((n) => n.id !== "me").forEach((n) => {
    expect(graph.edges.some((e) => e.kind === "tree" && e.target === n.id)).toBe(true);
  });
});

test("project tech links to matching skills", () => {
  const uses = graph.edges.filter((e) => e.source === "project-knowledge-triplet-extraction" && e.predicate === "uses");
  expect(uses.map((e) => e.target)).toEqual(expect.arrayContaining(["skill-python", "skill-faiss"]));
});
