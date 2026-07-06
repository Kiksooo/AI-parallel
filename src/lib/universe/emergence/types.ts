import type { EvidenceKind } from "@/lib/universe/evidence/types";
import type { Seam } from "@/lib/universe/phenomenon/seam-state";

/** A trace that already existed before the explorer arrived. */
export interface LeakedTrace {
  id: string;
  kind: EvidenceKind;
  lines: string[];
  anchorEntityId: string;
  /** Other places this already appears — reality overlaps */
  leaks: string[];
  /** When this entered the world (sim ticks before intersection) */
  sinceTick: number;
}

export interface WorldPresence {
  worldKey: string;
  traces: LeakedTrace[];
  entityCount: number;
  seams: Seam[];
}

export const PRESENCE_WITNESS_KEY = "universe-presence-witness";
