"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WorldPreview } from "@/types/world";
import type { Glimpse } from "@/lib/universe/types";
import { UniverseEngine } from "@/lib/universe/engine";

const FADE_MS = 1400;
const STILLNESS_MS = 700;

export function LivingWorld({ world }: { world: WorldPreview }) {
  const engineRef = useRef<UniverseEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new UniverseEngine(world);
  }
  const engine = engineRef.current;

  const [glimpse, setGlimpse] = useState<Glimpse | null>(null);
  const [visible, setVisible] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const g = engine.arrive();
    setGlimpse(g);
    const t = setTimeout(() => setVisible(true), STILLNESS_MS);
    return () => clearTimeout(t);
  }, [engine]);

  useEffect(() => {
    const interval = setInterval(() => engine.pulse(), 45_000);
    return () => clearInterval(interval);
  }, [engine]);

  const follow = useCallback(
    (token: string) => {
      if (moving) return;
      setMoving(true);
      setVisible(false);

      setTimeout(() => {
        const next = engine.stumble(token);
        setGlimpse(next);
        setTimeout(() => {
          setVisible(true);
          setMoving(false);
        }, STILLNESS_MS);
      }, FADE_MS);
    },
    [engine, moving]
  );

  if (!glimpse) return <div className="trace-void" />;

  return (
    <div className="trace-void">
      <div className="trace-grain" aria-hidden />
      <div className="trace-vignette" aria-hidden />

      <main
        className={`trace-space ${visible ? "trace-space--visible" : ""}${
          glimpse.silent && !glimpse.evidence ? " trace-space--empty" : ""
        }`}
      >
        {glimpse.evidence && (
          <article
            className={`trace-artifact trace-artifact--${glimpse.evidence.kind}`}
          >
            {glimpse.evidence.lines.map((line, i) => (
              <p key={`${glimpse.evidence!.id}-${i}`} className="trace-line">
                {line}
              </p>
            ))}
          </article>
        )}

        {glimpse.seam && (
          <article
            className={`trace-artifact trace-artifact--${glimpse.seam.kind} trace-artifact--seam`}
          >
            {glimpse.seam.lines.map((line, i) => (
              <p key={`${glimpse.seam!.id}-${i}`} className="trace-line">
                {line}
              </p>
            ))}
          </article>
        )}

        {glimpse.leaks && glimpse.leaks.length > 0 && (
          <div className="trace-overlap">
            {glimpse.leaks.map((title) => (
              <span key={title} className="trace-overlap-item">
                {title}
              </span>
            ))}
          </div>
        )}

        {glimpse.implication && (
          <p className="trace-implication">{glimpse.implication}</p>
        )}

        {glimpse.trace && (
          <button
            type="button"
            className="trace-ref"
            onClick={() => follow(glimpse.trace!.token)}
            disabled={moving}
          >
            {glimpse.trace.label}
          </button>
        )}
      </main>
    </div>
  );
}
