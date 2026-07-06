"use client";

import { useMemo } from "react";
import type { Evidence } from "@/lib/universe/evidence/types";
import { ArtifactObject, type ArtifactPlacement } from "./ArtifactObject";
import type { ParallaxState } from "./useParallax";

interface ArchiveSceneProps {
  focus: Evidence | null;
  related: Evidence[];
  ambient: Evidence[];
  focused: boolean;
  parallax: ParallaxState;
  onSelect: (id: string) => void;
}

function hash(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function placementFor(
  id: string,
  role: "focus" | "related" | "ambient",
  index: number,
  total: number
): ArtifactPlacement {
  const h = hash(id);
  if (role === "focus") {
    return { x: 0, y: 0, z: 80, rotateX: -4, rotateY: 6, rotateZ: -1, scale: 1.35 };
  }
  if (role === "related") {
    const angle = (index / Math.max(total, 1)) * Math.PI * 2 + (h % 100) * 0.01;
    const radius = 220 + (h % 60);
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.55,
      z: -120 - (h % 80),
      rotateX: -8 + (h % 12),
      rotateY: 12 + (h % 20),
      rotateZ: (h % 14) - 7,
      scale: 0.72,
    };
  }
  const layer = index % 3;
  const angle = (index / Math.max(total, 1)) * Math.PI * 2;
  const radius = 280 + layer * 90 + (h % 50);
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.45 + ((h % 40) - 20),
    z: -320 - layer * 140 - (h % 100),
    rotateX: -14 + (h % 16),
    rotateY: -10 + (h % 24),
    rotateZ: (h % 20) - 10,
    scale: 0.42 + layer * 0.06,
  };
}

export function ArchiveScene({
  focus,
  related,
  ambient,
  focused,
  parallax,
  onSelect,
}: ArchiveSceneProps) {
  const routes = useMemo(() => {
    if (!focus || related.length === 0) return [];
    return related.map((r, i) => {
      const a = placementFor(focus.id, "focus", 0, 1);
      const b = placementFor(r.id, "related", i, related.length);
      return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, key: r.id };
    });
  }, [focus, related]);

  return (
    <div
      className={`archive-scene ${focused ? "archive-scene--focused" : ""}`}
      style={
        {
          "--light-x": `${parallax.lightX}%`,
          "--light-y": `${parallax.lightY}%`,
        } as React.CSSProperties
      }
    >
      <div className="archive-scene-drift" aria-hidden>
        <div className="archive-particles" />
        <div className="archive-light-beam" />
        <svg className="archive-routes" viewBox="-500 -400 1000 800" aria-hidden>
          {routes.map((r) => (
            <line
              key={r.key}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              className="archive-route-line"
            />
          ))}
          <circle cx="0" cy="0" r="240" className="archive-route-ring" />
          <circle cx="0" cy="0" r="380" className="archive-route-ring archive-route-ring--outer" />
        </svg>
        <div className="archive-coords">ARCHIVE · {focus?.id.slice(0, 24) ?? "DRIFT"}</div>
      </div>

      <div className="archive-stage">
        {ambient.map((ev, i) => (
          <ArtifactObject
            key={ev.id}
            evidence={ev}
            placement={placementFor(ev.id, "ambient", i, ambient.length)}
            parallax={parallax}
            role="ambient"
            onSelect={onSelect}
          />
        ))}
        {related.map((ev, i) => (
          <ArtifactObject
            key={ev.id}
            evidence={ev}
            placement={placementFor(ev.id, "related", i, related.length)}
            parallax={parallax}
            role="related"
            onSelect={onSelect}
          />
        ))}
        {focus && (
          <ArtifactObject
            evidence={focus}
            placement={placementFor(focus.id, "focus", 0, 1)}
            parallax={parallax}
            role="focus"
            onSelect={onSelect}
          />
        )}
      </div>
    </div>
  );
}
