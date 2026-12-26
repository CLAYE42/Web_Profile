// src/hooks/useNavVisibility.js
// The nav shows for a few seconds on load, then stays out of the way while the graph is in full
// view. It appears once you scroll down from the graph and hides again when you scroll back.
import { useEffect, useState } from "react";

export const INTRO_MS = 3500;
const FULL_VIEW = 0.9; // share of the graph that must be on screen to count as "in full view"

export default function useNavVisibility(heroId = "home") {
  const [intro, setIntro] = useState(true);
  const [heroInFullView, setHeroInFullView] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero || !("IntersectionObserver" in window)) {
      setHeroInFullView(false); // no way to tell, so keep the nav available
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setHeroInFullView(entry.intersectionRatio >= FULL_VIEW),
      { threshold: [0, 0.5, FULL_VIEW, 1] }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  return intro || !heroInFullView;
}
