import React from "react";

// Shape by node type. Colour (set in CSS) plus shape plus label means type is never colour-only.
const SHAPE = {
  person: "circle", group: "circle", skill: "circle", delivery: "circle",
  organisation: "square", education: "square", platform: "square",
  role: "diamond", focus: "diamond", project: "hexagon",
};

export default function Shape({ type, r }) {
  switch (SHAPE[type]) {
    case "square":
      return <rect className="node__shape" x={-r} y={-r} width={r * 2} height={r * 2} rx={r * 0.35} />;
    case "diamond": {
      const k = r * 1.25;
      return <path className="node__shape" d={`M0 ${-k}L${k} 0L0 ${k}L${-k} 0Z`} />;
    }
    case "hexagon": {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        return `${(Math.cos(a) * r * 1.15).toFixed(1)} ${(Math.sin(a) * r * 1.15).toFixed(1)}`;
      });
      return <path className="node__shape" d={`M${pts.join("L")}Z`} />;
    }
    default:
      return <circle className="node__shape" r={r} />;
  }
}
