// src/data/graph.js
// Builds the knowledge graph of "me" from content.js, so the graph and the page below
// always say the same thing. Edges are triplets: subject --predicate--> object.
import {
  profile, links, currentRole, earlierRoles, platforms, deliverySkills, skills, projects, education,
} from "./content";

export const TYPE_LABELS = {
  person: "Me",
  group: "Group",
  organisation: "Organisation",
  role: "Role",
  project: "Project",
  skill: "Skill",
  platform: "Platform",
  delivery: "Delivery",
  education: "Education",
  focus: "Focus area",
};

// Types shown as filter chips in the legend
export const LEGEND = ["organisation", "role", "project", "skill", "platform", "delivery", "education", "focus"];

const RADIUS = { person: 30, group: 19, organisation: 13, role: 13, project: 13, education: 12, skill: 9, platform: 10, delivery: 10, focus: 13 };

const slug = (s) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Project tech names that differ from the skill names
const TECH_ALIASES = { "OpenAI GPT models": "OpenAI API", C: "C/C++" };

// Which role does each delivery skill belong to, and how
const DELIVERY_LINKS = {
  "Client portals": ["role-legal-technologist", "delivers"],
  "AI agents": ["role-legal-technologist", "delivers"],
  "Power Automate": ["role-legal-technologist", "uses"],
  "Client dashboards": ["role-legal-tech-support-analyst", "built"],
  "Technical troubleshooting": ["role-legal-tech-support-analyst", "performed"],
  "Demos & training": ["role-legal-technologist", "delivers"],
  "Requirements scoping": ["role-legal-technologist", "performs"],
};

const FOCUS = [
  {
    label: "Legal AI",
    summary: "Applying large language models to legal text. My dissertation extracted knowledge triplets from legal judgments, and I work with AI platforms and agents at CMS.",
  },
  {
    label: "Knowledge graphs",
    summary: "Representing knowledge as entities and relationships. The graph you are looking at is built from the same triplet idea as my dissertation.",
  },
  {
    label: "LLM prompting & retrieval",
    summary: "Multi-step prompting, semantic retrieval and contextual knowledge injection to make LLM output more accurate.",
  },
  {
    label: "Process improvement",
    summary: "Supporting solution building so lawyers' processes improve and client proposals get stronger, including Power Automate for internal efficiency.",
  },
];

const HUBS = [
  { id: "work", label: "Work", section: "experience", summary: "Where I work and have worked: roles and organisations." },
  { id: "education", label: "Education", section: "education", summary: "Degree, awards and school qualifications, with full grades." },
  { id: "projects", label: "Projects", section: "projects", summary: "Things I've built, from honours research to web apps." },
  { id: "skills", label: "Skills", section: "skills", summary: "Coding skills and professional strengths, grouped by experience level." },
  { id: "platforms", label: "Platforms", section: "platforms", summary: "Legal tech platforms I'm familiar with." },
  { id: "delivery", label: "Delivery", section: "platforms", summary: "What I do for lawyers and clients at CMS: solutions, automation and support." },
  { id: "focus", label: "Focus areas", section: null, summary: "The areas I'm most interested in and building towards." },
];

export function buildGraph() {
  const nodes = [];
  const edges = [];
  const byId = new Map();
  const edgeIds = new Set();

  const add = (node) => {
    const full = { type: "skill", summary: "", meta: "", points: [], links: [], section: null, pinned: false, parent: null, ...node };
    full.r = RADIUS[full.type] || 10;
    nodes.push(full);
    byId.set(full.id, full);
    return full;
  };

  const link = (source, target, predicate, kind = "cross") => {
    const id = `${source}|${predicate}|${target}`;
    if (edgeIds.has(id) || !byId.has(source) || !byId.has(target)) return;
    edgeIds.add(id);
    edges.push({ id, source, target, predicate, kind });
  };

  // child of a hub: node plus its tree edge
  const addChild = (hubId, node) => {
    const child = add({ ...node, parent: hubId });
    link(hubId, child.id, "includes", "tree");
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

  // hubs
  HUBS.forEach((hub) => {
    add({ ...hub, type: "group", parent: "me" });
    link("me", hub.id, "has", "tree");
  });

  // work: organisations and roles
  const roles = [currentRole, ...earlierRoles];
  const companies = [...new Set(roles.map((r) => r.company))];
  companies.forEach((company) => {
    const mine = roles.filter((r) => r.company === company);
    const start = mine[mine.length - 1].time.split(" – ")[0];
    const end = mine[0].time.split(" – ")[1] || mine[0].time;
    const isCms = company === "CMS";
    addChild("work", {
      id: `org-${slug(company)}`,
      type: "organisation",
      label: company,
      meta: `${start} – ${end}`,
      summary: `My roles here: ${mine.map((r) => r.role).join(" and ")}.`,
      section: isCms ? "experience" : "earlier",
      pinned: isCms,
    });
  });
  roles.forEach((role, i) => {
    const node = addChild("work", {
      id: `role-${slug(role.role)}`,
      type: "role",
      label: role.role,
      meta: `${role.company} · ${role.time}`,
      summary: role.summary,
      points: role.highlights,
      section: i === 0 ? "experience" : "earlier",
      pinned: i === 0,
    });
    link(node.id, `org-${slug(role.company)}`, "at");
  });

  // education
  const uni = education.university;
  const school = education.school;
  addChild("education", {
    id: "edu-uofg", type: "education", label: uni.institution, meta: uni.time,
    summary: `${uni.qualification}, ${uni.time}.`, section: "education",
  });
  addChild("education", {
    id: "edu-bsc", type: "education", label: uni.qualification, meta: uni.time, pinned: true,
    summary: uni.classification,
    points: uni.headline.map((m) => `${m.name} (${m.grade})`),
    section: "education",
  });
  addChild("education", {
    id: "edu-award", type: "education", label: "Level 4 Project Award", meta: "2025",
    summary: uni.award, section: "education",
  });
  addChild("education", {
    id: "edu-school", type: "education", label: school.institution, meta: school.time,
    summary: `${school.qualification}, ${school.time}.`,
    points: school.groups.map(
      (g) => `${g.label}: ${g.items.map((i) => (i.grade ? `${i.name} (${i.grade})` : i.name)).join(", ")}`
    ),
    section: "education",
  });
  addChild("education", {
    id: "edu-ou", type: "education", label: "Open University Certificate", meta: "via YASS",
    summary: school.groups[0].items[0].name, section: "education",
  });
  link("edu-bsc", "edu-uofg", "studied_at");
  link("edu-award", "edu-bsc", "awarded_during");
  link("edu-ou", "edu-school", "completed_alongside");

  // skills (created before projects so project tech can link to them)
  skills.forEach((group) => {
    group.items.forEach((item) => {
      addChild("skills", {
        id: `skill-${slug(item)}`,
        type: "skill",
        label: item,
        meta: group.group,
        summary: group.group === "Professional" ? "Professional skill." : `${group.group} coding skill.`,
        section: "skills",
        r: group.level === "strong" ? 11 : 9,
      });
    });
  });
  nodes.filter((n) => n.type === "skill").forEach((n) => { n.r = n.meta === "Experienced" ? 11 : 9; });

  // projects
  projects.forEach((p) => {
    const label = p.title.replace(/\s*\(.*\)$/, "");
    const node = addChild("projects", {
      id: `project-${slug(label)}`,
      type: "project",
      label,
      meta: p.time || "",
      summary: p.description,
      points: [`Built with: ${p.tech.join(", ")}`],
      links: p.links,
      award: p.award,
      section: "projects",
      pinned: p.tier === "lead",
    });
    p.tech.forEach((t) => {
      const target = TECH_ALIASES[t] || t;
      const skill = nodes.find((n) => n.type === "skill" && n.label.toLowerCase() === target.toLowerCase());
      if (skill) link(node.id, skill.id, "uses");
    });
  });

  // platforms and delivery
  platforms.forEach((name) => {
    const node = addChild("platforms", {
      id: `platform-${slug(name)}`, type: "platform", label: name,
      summary: "A legal tech platform I'm familiar with.", section: "platforms",
    });
    link("role-legal-technologist", node.id, "works_with");
  });
  deliverySkills.forEach((name) => {
    const node = addChild("delivery", {
      id: `delivery-${slug(name)}`, type: "delivery", label: name,
      summary: "Part of my solutions and delivery work at CMS.", section: "platforms",
    });
    const rule = DELIVERY_LINKS[name];
    if (rule) link(rule[0], node.id, rule[1]);
  });

  // focus areas
  FOCUS.forEach((f) => addChild("focus", { id: `focus-${slug(f.label)}`, type: "focus", label: f.label, summary: f.summary }));
  link("project-knowledge-triplet-extraction", "edu-award", "won");
  link("project-knowledge-triplet-extraction", "focus-legal-ai", "focuses_on");
  link("project-knowledge-triplet-extraction", "focus-knowledge-graphs", "focuses_on");
  link("project-knowledge-triplet-extraction", "focus-llm-prompting-and-retrieval", "focuses_on");
  link("role-legal-technologist", "focus-legal-ai", "applies");
  link("role-legal-technologist", "focus-process-improvement", "improves");

  // child counts for hub badges
  HUBS.forEach((h) => { byId.get(h.id).count = nodes.filter((n) => n.parent === h.id).length; });

  // every connection of a node, in both directions
  const neighbours = (id) =>
    edges
      .filter((e) => e.source === id || e.target === id)
      .map((e) => {
        const out = e.source === id;
        return { predicate: e.predicate, direction: out ? "out" : "in", node: byId.get(out ? e.target : e.source) };
      });

  return { nodes, edges, byId, neighbours, hubIds: HUBS.map((h) => h.id) };
}

export const graph = buildGraph();
