// src/hooks/useForceGraph.js
// Owns the simulation's lifecycle: it only runs while the hero is on screen and the tab
// is visible, switches off motion for prefers-reduced-motion, and eases off on touch devices.
import { useEffect, useRef } from "react";
import { createSimulation } from "../graph/simulation";

export default function useForceGraph(containerRef) {
  const ref = useRef(null);
  if (!ref.current) ref.current = createSimulation();
  const sim = ref.current;

  useEffect(() => {
    const el = containerRef.current;
    const mq = window.matchMedia ? (q) => window.matchMedia(q) : () => ({ matches: false });
    const reduce = mq("(prefers-reduced-motion: reduce)");
    const touch = mq("(hover: none)");

    const applyOptions = () =>
      sim.setOptions({
        animate: !reduce.matches,
        ambient: !reduce.matches,
        pointer: !reduce.matches && !touch.matches,
        fps: touch.matches ? 30 : 60,
      });
    applyOptions();

    let onScreen = true;
    let tabVisible = !document.hidden;
    const sync = () => sim.setPaused(!(onScreen && tabVisible));

    let observer = null;
    if (el && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
      observer.observe(el);
    }
    const onVisibility = () => { tabVisible = !document.hidden; sync(); };
    document.addEventListener("visibilitychange", onVisibility);
    if (reduce.addEventListener) reduce.addEventListener("change", applyOptions);

    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (reduce.removeEventListener) reduce.removeEventListener("change", applyOptions);
      sim.stop();
    };
  }, [sim, containerRef]);

  return sim;
}
