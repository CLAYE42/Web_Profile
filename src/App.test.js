import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

test("renders the graph hero, the profile below and the nav", () => {
  render(<App />);
  expect(screen.getByRole("group", { name: /interactive knowledge graph/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: /Erlend Clay/i })).toBeInTheDocument();
  ["Skills", "Education", "Legal Tech Platforms"].forEach((name) => {
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
  });
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getByRole("link", { name: "Graph" })).toBeInTheDocument();
  expect(within(nav).getByRole("link", { name: "Profile" })).toHaveAttribute("href", "#about");
  ["Erlend Clay", "Email", "LinkedIn", "GitHub"].forEach((name) =>
    expect(within(nav).getByRole("link", { name })).toBeInTheDocument()
  );
});

test("hubs expand to show their children and open a detail panel", () => {
  render(<App />);
  const before = document.querySelectorAll(".node").length;
  fireEvent.keyDown(screen.getByRole("button", { name: /^Skills, Group, collapsed/ }), { key: "Enter" });
  expect(screen.queryByRole("complementary")).toBeNull();
  fireEvent.keyDown(screen.getByRole("button", { name: /^Skills, Group/ }), { key: "Enter" });
  expect(document.querySelectorAll(".node").length).toBeGreaterThan(before);
  const panel = screen.getByRole("complementary");
  expect(within(panel).getByRole("heading", { level: 2, name: "Skills" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Coding skills, Group, collapsed/ })).toBeInTheDocument();
});

test("work opens in layers: organisations, then roles", () => {
  render(<App />);
  fireEvent.keyDown(screen.getByRole("button", { name: /^Work, Group, collapsed/ }), { key: "Enter" });
  expect(screen.getByRole("button", { name: /^Sanandaf UK, Organisation/ })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Legal Tech Support Analyst/ })).toBeNull();
  fireEvent.keyDown(screen.getByRole("button", { name: /^CMS, Organisation, collapsed/ }), { key: "Enter" });
  expect(screen.getByRole("button", { name: /^Legal Tech Support Analyst, Role/ })).toBeInTheDocument();
});

test("connections are hidden until asked for, then navigate to the connected node", () => {
  render(<App />);
  fireEvent.keyDown(screen.getByRole("button", { name: /^Legal Technologist, Role/ }), { key: "Enter" });
  const panel = screen.getByRole("complementary");
  expect(within(panel).queryByRole("button", { name: "CMS" })).toBeNull();
  fireEvent.click(within(panel).getByRole("button", { name: /show connections/i }));
  fireEvent.click(within(panel).getByRole("button", { name: "CMS" }));
  expect(within(screen.getByRole("complementary")).getByRole("heading", { level: 2, name: "CMS" })).toBeInTheDocument();
});

test("list view shows the same content as a nested outline", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /List/ }));
  expect(screen.getByRole("button", { name: "HighQ" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Client portals" })).toBeInTheDocument();
});

test("earlier experience is collapsed until expanded", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: /Earlier experience/i })).toHaveAttribute("aria-expanded", "false");
});

test("graph caption reads name, role, location; controls and List switch are separate", () => {
  render(<App />);
  const hero = screen.getByRole("region", { name: /knowledge graph of/i });
  const caption = hero.querySelector(".hero-caption");
  expect([...caption.querySelectorAll("p")].slice(0, 3).map((p) => p.textContent)).toEqual([
    "Erlend Clay",
    "Legal Technologist at CMS",
    "Glasgow",
  ]);
  expect(within(hero.querySelector(".graph-controls")).getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
  expect(within(hero.querySelector(".graph-view-toggle")).getByRole("button", { name: /List/ })).toBeInTheDocument();
});

test("a graph filter clears when you move to a node outside it", () => {
  render(<App />);
  const chip = screen.getByRole("button", { name: "Skill" });
  fireEvent.click(chip);
  expect(chip).toHaveAttribute("aria-pressed", "true");
  fireEvent.keyDown(screen.getByRole("button", { name: /^Work, Group/ }), { key: "Enter" });
  expect(chip).toHaveAttribute("aria-pressed", "false");
});

test("levels open and close one at a time, and reset closes everything", () => {
  render(<App />);
  const count = () => document.querySelectorAll(".node").length;
  const press = (name) => fireEvent.click(screen.getByRole("button", { name }));
  const start = count();
  press("Show next level");
  const one = count();
  press("Show next level");
  expect(one).toBeGreaterThan(start);
  expect(count()).toBeGreaterThan(one);
  expect(screen.getByRole("button", { name: "Show next level" })).toBeDisabled();
  press("Hide last level");
  expect(count()).toBe(one);
  press("Reset graph");
  expect(count()).toBe(start);
});

test("experience timeline stacks the CMS roles and reveals earlier jobs on request", () => {
  render(<App />);
  const experience = screen.getByRole("region", { name: "Experience" });
  expect(within(experience).getByRole("heading", { level: 4, name: "Legal Technologist" })).toBeInTheDocument();
  expect(within(experience).getByRole("heading", { level: 4, name: "Legal Tech Support Analyst" })).toBeInTheDocument();
  expect(document.getElementById("earlier-list")).not.toBeVisible();
  fireEvent.click(within(experience).getByRole("button", { name: "Show earlier experience" }));
  expect(document.getElementById("earlier-list")).toBeVisible();
});

test("page sections keep the ids the graph links to, with projects split in two", () => {
  render(<App />);
  ["about", "experience", "earlier", "platforms", "projects", "skills", "education", "contact"].forEach((id) =>
    expect(document.getElementById(id)).not.toBeNull()
  );
  ["University projects", "Personal projects"].forEach((name) =>
    expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument()
  );
});
