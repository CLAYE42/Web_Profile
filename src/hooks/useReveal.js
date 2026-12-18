// src/hooks/useReveal.js
// Fades tiles in the first time they scroll into view.
// Without IntersectionObserver (or if JS fails) everything stays visible.
import { useEffect } from "react";

export default function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return undefined;

    const tiles = Array.from(root.querySelectorAll(".tile"));
    tiles.forEach((tile, i) => tile.style.setProperty("--i", String(i % 3)));
    root.classList.add("fx-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    tiles.forEach((tile) => observer.observe(tile));

    return () => {
      observer.disconnect();
      root.classList.remove("fx-ready");
    };
  }, [rootRef]);
}
