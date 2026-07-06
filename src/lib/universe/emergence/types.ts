import type { EvidenceKind } from "@/lib/universe/evidence/types";
import type { ArtifactMedium } from "@/lib/universe/artifacts/types";
import type { CompiledArtifact } from "@/lib/universe/artifacts/types";
import type { PreservationProfile } from "@/lib/universe/preservation";
import type { Seam } from "@/lib/universe/phenomenon/seam-state";

/** A trace that already existed before the explorer arrived. */
export interface LeakedTrace {
  id: string;
  kind: EvidenceKind;
  medium: ArtifactMedium;
  fields: Record<string, string>;
  lines: string[];
  image?: string;
  anchorEntityId: string;
  entityRefs: string[];
  artifactRefs: string[];
  leaks: string[];
  sinceTick: number;
}

export interface WorldPresence {
  worldKey: string;
  traces: LeakedTrace[];
  artifacts: Record<string, CompiledArtifact>;
  byEntity: Record<string, string[]>;
  entityCount: number;
  preservation: PreservationProfile;
  seams: Seam[];
}

export const PRESENCE_WITNESS_KEY = "universe-presence-witness";
