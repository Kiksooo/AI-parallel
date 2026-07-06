"use client";

import { useEffect, useMemo, useState } from "react";
import type { SurvivingTrace } from "@/lib/universe/types";
import type { UniverseEngine } from "@/lib/universe/engine";
import { ArchiveScene } from "./ArchiveScene";
import { useParallax } from "./useParallax";

interface ImmersiveArchiveProps {
  engine: UniverseEngine;
  trace: SurvivingTrace;
  visible: boolean;
  onOpen: (artifactId: string) => void;
}

export function ImmersiveArchive({
  engine,
  trace,
  visible,
  onOpen,
}: ImmersiveArchiveProps) {
  const parallax = useParallax(visible);
  const [zoomed, setZoomed] = useState(false);
  const focusId = trace.evidence?.id ?? null;

  const { focus, related, ambient } = useMemo(
    () => engine.sceneArtifacts(focusId),
    [engine, focusId, trace.revision]
  );

  const handleSelect = (id: string) => {
    if (id === focusId && !zoomed) {
      setZoomed(true);
      return;
    }
    setZoomed(false);
    onOpen(id);
  };

  useEffect(() => {
    setZoomed(false);
  }, [focusId]);

  const material = engine.getMaterialLanguage();

  return (
    <div
      className={`immersive-archive culture-material ${visible ? "immersive-archive--visible" : ""} ${zoomed ? "immersive-archive--zoomed" : ""}`}
      style={engine.getCultureStyle()}
      data-print={material.printing}
      data-photo={material.photography}
      data-paper={material.paper}
      data-archive={material.archive}
      data-era={material.era}
    >
      <ArchiveScene
        focus={focus}
        related={zoomed ? related : []}
        ambient={ambient}
        focused={zoomed}
        parallax={parallax}
        onSelect={handleSelect}
      />
    </div>
  );
}
