// src/hooks/usePointerFx.js
// One pointer listener drives every mouse effect by writing CSS variables.
// React never re-renders for these, so it stays smooth.
//
//   .tile           gets --mx/--my (cursor position inside it) and --near (0/1)
//   [data-tilt]     also gets --rx/--ry (3D tilt, desktop mouse only)
//   [data-magnetic] gets --tx/--ty (pulls slightly towards the cursor)
//   root            gets --gx/--gy (ambient page glow)
//
// Touch devices get a short "tap glow" instead (.is-tapped).
import { useEffect } from "react";

const NEAR = 160; // px: how far from a tile the border starts to light up
const MAGNET_RADIUS = 90; // px beyond a button's edge
const TILT = 5; // max degrees

export default function usePointerFx(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia) return undefined;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timers = [];
    let frame = 0;
    let point = null;

    const set = (el, name, value) => el.style.setProperty(name, value);

    const paint = () => {
      frame = 0;
      if (point) {
        set(root, "--gx", `${point.x}px`);
        set(root, "--gy", `${point.y}px`);
      }

      root.querySelectorAll(".tile").forEach((tile) => {
        const r = tile.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const tilts = tile.hasAttribute("data-tilt") && !reduceMotion.matches;

        if (!point) {
          set(tile, "--near", "0");
          if (tilts) {
            set(tile, "--rx", "0deg");
            set(tile, "--ry", "0deg");
          }
          return;
        }

        const x = point.x - r.left;
        const y = point.y - r.top;
        const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
        const near = x >= -NEAR && y >= -NEAR && x <= r.width + NEAR && y <= r.height + NEAR;

        set(tile, "--mx", `${x.toFixed(0)}px`);
        set(tile, "--my", `${y.toFixed(0)}px`);
        set(tile, "--near", near ? "1" : "0");

        if (tilts) {
          const px = inside ? x / r.width - 0.5 : 0;
          const py = inside ? y / r.height - 0.5 : 0;
          set(tile, "--rx", `${(-py * 2 * TILT).toFixed(2)}deg`);
          set(tile, "--ry", `${(px * 2 * TILT).toFixed(2)}deg`);
        }
      });

      root.querySelectorAll("[data-magnetic]").forEach((el) => {
        if (!point || reduceMotion.matches) {
          set(el, "--tx", "0px");
          set(el, "--ty", "0px");
          return;
        }
        const r = el.getBoundingClientRect();
        const dx = point.x - (r.left + r.width / 2);
        const dy = point.y - (r.top + r.height / 2);
        const reach = MAGNET_RADIUS + Math.max(r.width, r.height) / 2;
        const active = Math.hypot(dx, dy) < reach;
        set(el, "--tx", active ? `${(dx * 0.25).toFixed(1)}px` : "0px");
        set(el, "--ty", active ? `${(dy * 0.25).toFixed(1)}px` : "0px");
      });
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    const onMove = (e) => {
      if (e.pointerType !== "mouse" || !finePointer.matches) return;
      point = { x: e.clientX, y: e.clientY };
      schedule();
    };

    const onLeave = () => {
      point = null;
      schedule();
    };

    const onDown = (e) => {
      if (e.pointerType === "mouse") return;
      const tile = e.target.closest && e.target.closest(".tile");
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      set(tile, "--mx", `${(e.clientX - r.left).toFixed(0)}px`);
      set(tile, "--my", `${(e.clientY - r.top).toFixed(0)}px`);
      tile.classList.add("is-tapped");
      timers.push(window.setTimeout(() => tile.classList.remove("is-tapped"), 700));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(frame);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [rootRef]);
}
