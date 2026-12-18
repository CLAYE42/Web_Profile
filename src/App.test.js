import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";

test("renders the graph hero, the profile below and the nav", () => {
  render(<App />);
  expect(screen.getByRole("group", { name: /interactive knowledge graph/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: /Erlend Clay/i })).toBeInTheDocument();
  ["Skills", "Education", "Contact"].forEach((name) => {
    expect(screen.getByRole("heading", { level: 2, name })).toBeInTheDocument();
  });
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getByRole("link", { name: "Home" })).toBeInTheDocument();
  expect(within(nav).getByRole("link", { name: "GitHub" })).toBeInTheDocument();
});

test("hubs expand to show their children and open a detail panel", () => {
  render(<App />);
  const before = document.querySelectorAll(".node").length;
  fireEvent.keyDown(screen.getByRole("button", { name: /^Skills, Group, collapsed/ }), { key: "Enter" });
  expect(document.querySelectorAll(".node").length).toBeGreaterThan(before);
  const panel = screen.getByRole("complementary");
  expect(within(panel).getByRole("heading", { level: 2, name: "Skills" })).toBeInTheDocument();
});

test("connections in the panel navigate to the connected node", () => {
  render(<App />);
  fireEvent.keyDown(screen.getByRole("button", { name: /^Legal Technologist, Role/ }), { key: "Enter" });
  const panel = screen.getByRole("complementary");
  fireEvent.click(within(panel).getByRole("button", { name: "CMS" }));
  expect(within(screen.getByRole("complementary")).getByRole("heading", { level: 2, name: "CMS" })).toBeInTheDocument();
});

test("list view shows the same content as an outline", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /List/ }));
  expect(screen.getByRole("button", { name: "HighQ" })).toBeInTheDocument();
});

test("earlier experience is collapsed until expanded", () => {
  render(<App />);
  expect(screen.getByRole("button", { name: /Earlier experience/i })).toHaveAttribute("aria-expanded", "false");
});
