// src/data/graph.js
// Builds the knowledge graph of "me" from content.js, so the graph and the page below
// always say the same thing. Edges are triplets: subject --predicate--> object.
//
// Structure (each level appears when its parent is expanded):
//   me
//   ├─ Work ──────────── organisation ── role
//   ├─ Education ─────── school / university / certificate ── qualifications
//   ├─ Projects ──────── University projects / Personal projects ── project
//   ├─ Skills ────────── Coding skills / Professional skills ── skill / professional delivery
//   └─ Legal Tech Platforms ── platform
// "tree" edges form that hierarchy; "cross" edges link across it (project uses skill, role delivers
// a professional delivery item, role works with a platform, etc.).
import {
  profile, links, currentRole, earlierRoles, platforms, platformLink, deliverySkills, skills, projects, education,
} from "./content";

export const TYPE_LABELS = {
  person: "Me",
  group: "Group",
  organisation: "Organisation",
  role: "Role",
  project: "Project",
  skill: "Skill",
  platform: "Platform",
  delivery: "Professional delivery",
  education: "Education",
};

// Types shown as filter chips in the legend
export const LEGEND = ["organisation", "role", "project", "skill", "platform", "delivery", "education"];

// Every edge must use one of these (checked in graph.test.js).
// "includes" and "split_into" are used only for category nodes (a group listing its members);
// everything else says something specific.
export const PREDICATES = [
  "has",
  "familiar_with",
  "split_into",
  "includes",
  "working_at",
  "worked_at",
  "employs_as",
  "employed_as",
  "studied_at",
  "completed",
  "awarded",
  "delivers",
  "built",
  "performs",
  "performed",
  "uses",
  "works_with",
  "won",
  "completed_alongside",
];

const RADIUS = { person: 30, group: 19, organisation: 13, role: 13, project: 13, education: 12, skill: 9, platform: 10, delivery: 10 };

const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // é -> e
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// Project tech names that differ from the skill names
const TECH_ALIASES = { "OpenAI GPT models": "OpenAI API", C: "C/C++" };

// Professional delivery items sit under Professional skills, and each one is also linked to the
// role(s) it comes from: [role, verb] pairs. An item can belong to more than one role.
// Every name in deliverySkills (content.js) must appear here.
const DELIVERY = {
  "Client portals": [["Legal Technologist", "delivers"]],
  "AI agents": [["Legal Technologist", "delivers"]],
  "Power Automate": [["Legal Technologist", "uses"]],
  "Demos & training": [["Legal Technologist", "delivers"], ["Legal Tech Support Analyst", "performed"]],
  "Requirements scoping": [["Legal Technologist", "performs"]],
  "Client dashboards": [["Legal Tech Support Analyst", "built"]],
  "Technical troubleshooting": [["Legal Technologist", "performs"], ["Legal Tech Support Analyst", "performed"]],
};

// Top level: what "me" connects to, and how.
const HUBS = [
  { id: "work", label: "Work", predicate: "has", section: "experience", summary: "Where I work and have worked, and the roles I've held there." },
  { id: "education", label: "Education", predicate: "has", section: "education", summary: "School, university and certificate, with full grades." },
  { id: "projects", label: "Projects", predicate: "has", section: "projects", summary: "Things I've built, from university work to personal projects." },
  { id: "skills", label: "Skills", predicate: "has", section: "skills", summary: "Coding skills and professional skills." },
  { id: "platforms", label: "Legal Tech Platforms", predicate: "familiar_with", section: "platforms", summary: "Legal tech platforms I'm familiar with. Select one to open its website." },
];

export function buildGraph() {
  const nodes = [];
  const edges = [];
  const byId = new Map();
  const edgeIds = new Set();

  const add = (node) => {
    const full = { type: "skill", summary: "", meta: "", points: [], links: [], section: null, pinned: false, parent: null, ...node };
    full.r = node.r || RADIUS[full.type] || 10;
    nodes.push(full);
    byId.set(full.id, full);
    return full;
  };

  const link = (source, target, predicate, kind = "cross") => {
    if (!byId.has(source) || !byId.has(target)) return;
    const id = `${source}|${predicate}|${target}`;
    if (edgeIds.has(id)) return;
    edgeIds.add(id);
    edges.push({ id, source, target, predicate, kind });
  };

  // child of a parent node: the node plus its tree edge
  const addChild = (parentId, node, predicate) => {
    const child = add({ ...node, parent: parentId });
    link(parentId, child.id, predicate, "tree");
    return child;
  };

  // me
  add({
    id: "me",
    type: "person",
    label: profile.name,
    summary: profile.bio,
    meta: `${profile.title} at ${profile.employer} · ${profile.location}`,
    section: "about",
    links: [
      { label: "GitHub", url: links.github },
      { label: "LinkedIn", url: links.linkedin },
      { label: "Email", url: links.email },
    ],
  });

  // top-level hubs
  HUBS.forEach(({ predicate, ...hub }) => {
    add({ ...hub, type: "group", parent: "me" });
    link("me", hub.id, predicate, "tree");
  });

  // work: organisation (where) -> role
  const roles = [currentRole, ...earlierRoles];
  const companies = [...new Set(roles.map((r) => r.company))];
  companies.forEach((company) => {
    const mine = roles.filter((r) => r.company === company);
    const isCurrent = mine.includes(currentRole);
    const start = mine[mine.length - 1].time.split(" – ")[0];
    const end = mine[0].time.split(" – ")[1] || mine[0].time;
    addChild(
      "work",
      {
        id: `org-${slug(company)}`,
        type: "organisation",
        label: company,
        meta: `${start} – ${end}`,
        summary: `My roles here: ${mine.map((r) => r.role).join(" and ")}.`,
        section: isCurrent ? "experience" : "earlier",
        pinned: isCurrent,
      },
      isCurrent ? "working_at" : "worked_at"
    );
  });
  roles.forEach((role) => {
    const isCurrentRole = role === currentRole;
    addChild(
      `org-${slug(role.company)}`,
      {
        id: `role-${slug(role.role)}`,
        type: "role",
        label: role.role,
        meta: `${role.company} · ${role.time}`,
        summary: role.summary,
        points: role.highlights,
        section: role.company === currentRole.company ? "experience" : "earlier",
        pinned: isCurrentRole,
      },
      isCurrentRole ? "employs_as" : "employed_as"
    );
  });

  // education: school, university, certificate -> qualifications
  const uni = education.university;
  const school = education.school;
  const ouGroup = school.groups.find((g) => g.label === "YASS");
  const schoolGroups = school.groups.filter((g) => g !== ouGroup);

  addChild(
    "education",
    {
      id: "edu-biggar", type: "education", label: school.institution, meta: school.time,
      summary: `${school.qualification}, ${school.time}.`, section: "education",
    },
    "studied_at"
  );
  addChild(
    "education",
    {
      id: "edu-uofg", type: "education", label: uni.institution, meta: uni.time, pinned: true,
      summary: `${uni.qualification}, ${uni.time}.`, section: "education",
    },
    "studied_at"
  );
  addChild(
    "education",
    {
      id: "edu-ou", type: "education", label: "Open University Certificate", meta: "via YASS",
      summary: ouGroup ? ouGroup.items[0].name : "", section: "education",
    },
    "completed"
  );

  addChild(
    "edu-uofg",
    {
      id: "edu-bsc", type: "education", label: uni.qualification, meta: uni.time, pinned: true,
      summary: uni.classification,
      points: uni.headline.map((m) => `${m.name} (${m.grade})`),
      section: "education",
    },
    "awarded"
  );
  addChild(
    "edu-uofg",
    {
      id: "edu-award", type: "education", label: "Level 4 Project Award", meta: "2025",
      summary: uni.award, section: "education",
    },
    "awarded"
  );

  // Biggar High School: one node per qualification level (not every subject)
  schoolGroups.forEach((g) => {
    addChild(
      "edu-biggar",
      {
        id: `edu-${slug(g.label)}`, type: "education", label: g.label, meta: school.institution,
        summary: `${g.items.length} ${g.items.length === 1 ? "subject" : "subjects"}.`,
        points: g.items.map((i) => (i.grade ? `${i.name} (${i.grade})` : i.name)),
        section: "education",
      },
      "awarded"
    );
  });
  link("edu-ou", "edu-biggar", "completed_alongside");

  // skills: coding and professional
  addChild(
    "skills",
    { id: "skills-coding", type: "group", label: "Coding skills", r: 15, summary: "Languages, frameworks and tools I code with.", section: "skills" },
    "split_into"
  );
  addChild(
    "skills",
    { id: "skills-professional", type: "group", label: "Professional skills", r: 15, summary: "Skills I use working with people and clients.", section: "skills" },
    "split_into"
  );
  skills.forEach((group) => {
    const parent = group.kind === "professional" ? "skills-professional" : "skills-coding";
    group.items.forEach((item) => {
      addChild(
        parent,
        {
          id: `skill-${slug(item)}`,
          type: "skill",
          label: item,
          meta: group.group,
          summary: group.kind === "professional" ? "Professional skill." : `${group.group} coding skill.`,
          section: "skills",
          r: group.level === "strong" ? 11 : 9,
        },
        "includes"
      );
    });
  });

  // professional delivery: under Professional skills, linked to the role(s) it comes from
  deliverySkills.forEach((name) => {
    const rules = DELIVERY[name];
    if (!rules) return;
    const id = `delivery-${slug(name)}`;
    addChild(
      "skills-professional",
      {
        id,
        type: "delivery",
        label: name,
        meta: rules.map(([role]) => role).join(" · "),
        summary: `Professional delivery skill, from my work as ${rules.map(([role]) => role).join(" and ")} at CMS.`,
        section: "skills",
      },
      "includes"
    );
    rules.forEach(([role, verb]) => link(`role-${slug(role)}`, id, verb));
  });

  // projects: university and personal
  addChild(
    "projects",
    { id: "projects-university", type: "group", label: "University projects", r: 15, summary: "Projects from my BSc (Hons) Computing Science at the University of Glasgow.", section: "projects" },
    "split_into"
  );
  addChild(
    "projects",
    { id: "projects-personal", type: "group", label: "Personal projects", r: 15, summary: "Projects I built in my own time.", section: "projects" },
    "split_into"
  );
  projects.forEach((p) => {
    const label = p.title.replace(/\s*\(.*\)$/, "");
    const node = addChild(
      p.category === "personal" ? "projects-personal" : "projects-university",
      {
        id: `project-${slug(label)}`,
        type: "project",
        label,
        meta: p.time || "",
        summary: p.description,
        points: [`Built with: ${p.tech.join(", ")}`],
        links: p.links,
        award: p.award,
        section: "projects",
      },
      "includes"
    );
    p.tech.forEach((t) => {
      const target = TECH_ALIASES[t] || t;
      const skill = nodes.find((n) => n.type === "skill" && n.label.toLowerCase() === target.toLowerCase());
      if (skill) link(node.id, skill.id, "uses");
    });
  });
  link("project-knowledge-triplet-extraction", "edu-award", "won");

  // legal tech platforms (each links out; the Legal Technology Hub is the fallback)
  platforms.forEach((platform) => {
    const id = `platform-${slug(platform.name)}`;
    const out = platformLink(platform);
    addChild(
      "platforms",
      {
        id,
        type: "platform",
        label: platform.name,
        summary: "A legal tech platform I'm familiar with.",
        links: out ? [out] : [],
        section: "platforms",
      },
      "includes"
    );
    link("role-legal-technologist", id, "works_with");
  });

  // children, counts and expandability
  const childrenOf = new Map();
  nodes.forEach((n) => {
    if (!n.parent) return;
    if (!childrenOf.has(n.parent)) childrenOf.set(n.parent, []);
    childrenOf.get(n.parent).push(n.id);
  });
  nodes.forEach((n) => {
    n.count = (childrenOf.get(n.id) || []).length;
    n.expandable = n.id !== "me" && n.count > 0;
  });

  const expandableIds = nodes.filter((n) => n.expandable).map((n) => n.id);

  // depth: me 0, top-level hubs 1, their children 2, and so on (parents are always created first)
  nodes.forEach((n) => { n.depth = n.id === "me" ? 0 : byId.get(n.parent).depth + 1; });

  // "Expand" opens one more level each time: the shallowest level that isn't fully open yet.
  // Returns null when everything is already open.
  const nextExpansion = (expanded) => {
    const depths = [...new Set(nodes.filter((n) => n.expandable).map((n) => n.depth))].sort((a, b) => a - b);
    for (let i = 0; i < depths.length; i += 1) {
      const layer = nodes.filter((n) => n.expandable && n.depth === depths[i]);
      if (layer.some((n) => !expanded.has(n.id))) return new Set([...expanded, ...layer.map((n) => n.id)]);
    }
    return null;
  };

  // "Collapse" closes the deepest open level. Returns null when nothing is open.
  const previousExpansion = (expanded) => {
    if (!expanded.size) return null;
    const deepest = Math.max(...[...expanded].map((id) => (byId.get(id) ? byId.get(id).depth : 0)));
    return new Set([...expanded].filter((id) => (byId.get(id) ? byId.get(id).depth : 0) < deepest));
  };

  // ids of the nodes above this one that must be expanded for it to show (excluding "me")
  const ancestors = (id) => {
    const out = [];
    let node = byId.get(id);
    while (node && node.parent && node.parent !== "me") {
      out.push(node.parent);
      node = byId.get(node.parent);
    }
    return out;
  };

  // Which nodes are on screen: me, the top-level hubs, and any node whose parent is on screen
  // and either expanded or pinned (pinned nodes are highlights that show from the start).
  // Parents are always created before their children, so one pass is enough.
  const visibleIds = (expanded) => {
    const ids = new Set(["me"]);
    nodes.forEach((n) => {
      if (n.id === "me") return;
      if (n.parent === "me") ids.add(n.id);
      else if (ids.has(n.parent) && (n.pinned || expanded.has(n.parent))) ids.add(n.id);
    });
    return ids;
  };

  // every connection of a node, in both directions
  const neighbours = (id) =>
    edges
      .filter((e) => e.source === id || e.target === id)
      .map((e) => {
        const out = e.source === id;
        return { predicate: e.predicate, direction: out ? "out" : "in", node: byId.get(out ? e.target : e.source) };
      });

  return {
    nodes, edges, byId, neighbours, ancestors, visibleIds, expandableIds, nextExpansion, previousExpansion, hubIds: HUBS.map((h) => h.id),
  };
}

export const graph = buildGraph();
