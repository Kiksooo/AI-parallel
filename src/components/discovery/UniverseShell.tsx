"use client";

import type { WorldPreview } from "@/types/world";
import { LivingWorld } from "@/components/world/LivingWorld";

export function UniverseShell({ world }: { world: WorldPreview }) {
  return <LivingWorld world={world} />;
}
