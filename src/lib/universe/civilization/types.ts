import type { MemoryLayer } from "./memory";

export interface CivilizationProcesses {
  geological: { strain: number };
  biological: { drift: number };
  cultural: { divergence: number };
  political: { pressure: number; tradeFlux: number; reaction: number };
}

export interface SurfaceSymptom {
  id: string;
  tick: number;
  layer: MemoryLayer;
  line: string;
  rootIds: string[];
  entityId?: string;
  seen: boolean;
}

export interface CivilizationRuntime {
  worldKey: string;
  simTick: number;
  lastTickAt: number;
  processes: CivilizationProcesses;
  symptoms: SurfaceSymptom[];
  focusId: string | null;
  focusArtifactId: string | null;
  stumbled: string[];
}

export const CIV_STORAGE_KEY = "parallel-earth-civilization";
export const MS_PER_TICK = 12_000;
export const MAX_SYMPTOMS = 150;
export const MAX_CATCHUP = 120;

export function freshProcesses(): CivilizationProcesses {
  return {
    geological: { strain: 0.2 },
    biological: { drift: 0.3 },
    cultural: { divergence: 0.4 },
    political: { pressure: 0.5, tradeFlux: 0.3, reaction: 0.2 },
  };
}
