import fs from "fs";
import { delivery, projects, roles } from "./content";
import { graph } from "./graph";

test("content has no broken references", () => {
  const titles = roles.map((r) => r.role);
  Object.values(delivery).flat().forEach(([role]) => expect(titles).toContain(role));
  expect(new Set(graph.nodes.map((n) => n.id)).size).toBe(graph.nodes.length);
  projects.forEach((p) => {
    if (p.live) expect(p.live).toMatch(/^https:/);
    if (p.dissertation) expect(fs.existsSync(`public${p.dissertation}`)).toBe(true);
  });
});
