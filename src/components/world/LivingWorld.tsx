"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WorldPreview } from "@/types/world";
import type { SurvivingTrace } from "@/lib/universe/types";
import { UniverseEngine } from "@/lib/universe/engine";
import { ImmersiveArchive } from "./immersive/ImmersiveArchive";

const FADE_MS = 900;
const PULSE_MS = 12_000;

export function LivingWorld({ world }: { world: WorldPreview }) {
  const engineRef = useRef<UniverseEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new UniverseEngine(world);
  }
  const engine = engineRef.current;

  const [trace, setTrace] = useState<SurvivingTrace | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = engine.arrive();
    setTrace(t);
    const id = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(id);
  }, [engine]);

  useEffect(() => {
    const interval = setInterval(() => {
      const artifactId = trace?.evidence?.id;
      engine.pulse();
      const refreshed = engine.refreshIfViewing(artifactId);
      if (refreshed?.evidence) {
        setTrace(refreshed);
      }
    }, PULSE_MS);
    return () => clearInterval(interval);
  }, [engine, trace?.evidence?.id]);

  const open = useCallback(
    (artifactId: string) => {
      setVisible(false);
      setTimeout(() => {
        setTrace(engine.openArtifact(artifactId));
        setVisible(true);
      }, FADE_MS);
    },
    [engine]
  );

  if (!trace) {
    return <div className="immersive-archive immersive-archive--boot" />;
  }

  return (
    <ImmersiveArchive
      engine={engine}
      trace={trace}
      visible={visible}
      onOpen={open}
    />
  );
}
