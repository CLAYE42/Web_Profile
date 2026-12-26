// src/App.js
import React, { useRef } from "react";
import Nav from "./components/Nav";
import GraphHero from "./components/graph/GraphHero";
import Intro from "./components/Intro";
import CurrentRole from "./components/CurrentRole";
import Dissertation from "./components/Dissertation";
import Platforms from "./components/Platforms";
import Skills from "./components/Skills";
import Education from "./components/Education";
import Projects from "./components/Projects";
import EarlierExperience from "./components/EarlierExperience";
import Contact from "./components/Contact";
import ThemeToggle from "./components/ThemeToggle";
import useNavVisibility from "./hooks/useNavVisibility";
import usePointerFx from "./hooks/usePointerFx";
import useReveal from "./hooks/useReveal";
import useScrollSpy from "./hooks/useScrollSpy";
import useTheme from "./hooks/useTheme";

const SECTION_IDS = ["home", "about", "experience", "projects", "skills", "education", "contact"];

function App() {
  const rootRef = useRef(null);
  const { theme, toggle } = useTheme();
  const active = useScrollSpy(SECTION_IDS);
  const navVisible = useNavVisibility("home");

  usePointerFx(rootRef);
  useReveal(rootRef);

  return (
    <div ref={rootRef} className="app">
      <Nav active={active} visible={navVisible} />
      <GraphHero />
      <main className="container bento">
        <Intro />
        <CurrentRole />
        <Dissertation />
        <Platforms />
        <Skills />
        <Education />
        <Projects />
        <EarlierExperience />
        <Contact />
      </main>
      <p className="container copyright muted">© {new Date().getFullYear()} Erlend Clay</p>
      <ThemeToggle theme={theme} onToggle={toggle} />
    </div>
  );
}

export default App;
