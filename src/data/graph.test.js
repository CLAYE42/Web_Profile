import { graph, PREDICATES } from "./graph";
import { deliverySkills, platforms, platformLink } from "./content";

test("every edge points at real nodes and ids are unique", () => {
  const ids = new Set(graph.nodes.map((n) => n.id));
  expect(ids.size).toBe(graph.nodes.length);
  graph.edges.forEach((e) => {
    expect(ids.has(e.source)).toBe(true);
    expect(ids.has(e.target)).toBe(true);
  });
});

test("every node except me hangs off exactly one parent", () => {
  graph.nodes.filter((n) => n.id !== "me").forEach((n) => {
    const parents = graph.edges.filter((e) => e.kind === "tree" && e.target === n.id);
    expect(parents).toHaveLength(1);
    expect(parents[0].source).toBe(n.parent);
  });
});

test("every edge uses a predicate from the vocabulary", () => {
  graph.edges.forEach((e) => expect(PREDICATES).toContain(e.predicate));
});

test("work: organisations first, then roles, then delivery", () => {
  const org = graph.byId.get("org-cms");
  expect(org.parent).toBe("work");
  expect(graph.byId.get("role-legal-technologist").parent).toBe("org-cms");
  expect(graph.byId.get("role-legal-tech-support-analyst").parent).toBe("org-cms");
  const working = graph.edges.find((e) => e.source === "work" && e.target === "org-cms");
  expect(working.predicate).toBe("working_at");
  const worked = graph.edges.find((e) => e.source === "work" && e.target === "org-sanandaf-uk");
  expect(worked.predicate).toBe("worked_at");
});

test("delivery items sit under Professional skills and stay linked to their role(s)", () => {
  deliverySkills.forEach((name) => {
    const node = graph.nodes.find((n) => n.type === "delivery" && n.label === name);
    expect(node).toBeDefined();
    expect(node.parent).toBe("skills-professional");
    const fromRoles = graph.edges.filter((e) => e.target === node.id && e.kind === "cross");
    expect(fromRoles.length).toBeGreaterThan(0);
    fromRoles.forEach((e) => expect(graph.byId.get(e.source).type).toBe("role"));
  });
  const troubleshooting = graph.edges.filter((e) => e.target === "delivery-technical-troubleshooting" && e.kind === "cross");
  expect(troubleshooting).toHaveLength(2);
});

test("expand opens one level at a time and collapse walks back", () => {
  const one = graph.nextExpansion(new Set());
  expect(graph.visibleIds(one).has("org-sanandaf-uk")).toBe(true);
  expect(graph.visibleIds(one).has("skill-python")).toBe(false);
  const two = graph.nextExpansion(one);
  expect(graph.visibleIds(two).has("skill-python")).toBe(true);
  expect(graph.visibleIds(two).size).toBe(graph.nodes.length);
  expect(graph.nextExpansion(two)).toBeNull();
  expect(graph.previousExpansion(two)).toEqual(one);
  expect(graph.previousExpansion(one)).toEqual(new Set());
  expect(graph.previousExpansion(new Set())).toBeNull();
});

test("education is layered: institutions, then qualifications", () => {
  ["edu-biggar", "edu-uofg", "edu-ou"].forEach((id) => expect(graph.byId.get(id).parent).toBe("education"));
  expect(graph.byId.get("edu-bsc").parent).toBe("edu-uofg");
  expect(graph.byId.get("edu-award").parent).toBe("edu-uofg");
  expect(graph.nodes.filter((n) => n.parent === "edu-biggar").length).toBe(3);
});

test("projects are split into university and personal", () => {
  expect(graph.byId.get("project-budgit").parent).toBe("projects-personal");
  expect(graph.byId.get("project-pokedex-web-app").parent).toBe("projects-personal");
  expect(graph.byId.get("project-knowledge-triplet-extraction").parent).toBe("projects-university");
  expect(graph.byId.get("project-java-games").parent).toBe("projects-university");
});

test("skills are split into coding and professional", () => {
  expect(graph.byId.get("skill-python").parent).toBe("skills-coding");
  expect(graph.byId.get("skill-presenting").parent).toBe("skills-professional");
});

test("project tech links to matching skills", () => {
  const uses = graph.edges.filter((e) => e.source === "project-knowledge-triplet-extraction" && e.predicate === "uses");
  expect(uses.map((e) => e.target)).toEqual(expect.arrayContaining(["skill-python", "skill-faiss"]));
});

test("every platform has a link, falling back to the Legal Technology Hub", () => {
  platforms.forEach((p) => expect(platformLink(p)).not.toBeNull());
  expect(platformLink(platforms.find((p) => p.name === "Office & Dragons")).label).toBe("Legal Technology Hub");
  expect(graph.byId.get("platform-highq").links[0].url).toMatch(/^https:\/\//);
});

test("no focus areas and no delivery hub", () => {
  expect(graph.nodes.some((n) => n.type === "focus")).toBe(false);
  expect(graph.byId.has("focus")).toBe(false);
  expect(graph.byId.has("delivery")).toBe(false);
});

test("only highlights show at first; expanding shows children and keeps parents visible", () => {
  const start = graph.visibleIds(new Set());
  ["me", "work", "education", "projects", "skills", "platforms", "org-cms", "role-legal-technologist", "edu-uofg", "edu-bsc"].forEach((id) =>
    expect(start.has(id)).toBe(true)
  );
  expect(start.has("role-legal-tech-support-analyst")).toBe(false);
  expect(start.has("org-sanandaf-uk")).toBe(false);
  const open = graph.visibleIds(new Set(["work", "org-cms"]));
  expect(open.has("org-sanandaf-uk")).toBe(true);
  expect(open.has("role-legal-tech-support-analyst")).toBe(true);
  expect(graph.ancestors("delivery-ai-agents")).toEqual(["skills-professional", "skills"]);
});
