import type { Evidence } from "@/lib/universe/evidence/types";
import type { Glimpse } from "@/lib/universe/types";
import type { CivilizationEngine } from "@/lib/universe/civilization/engine";
import { traceToEvidence } from "@/lib/universe/emergence/evidence";
import { artifactRevision, resolveArtifact } from "@/lib/universe/emergence/resolve";

export interface SurvivingTrace {
  key: string;
  evidence: Evidence | null;
  seam?: Evidence;
  silent: boolean;
  revision?: number;
}

export function glimpseToSurviving(glimpse: Glimpse): SurvivingTrace {
  return {
    key: glimpse.key,
    evidence: glimpse.evidence,
    seam: glimpse.seam,
    silent: glimpse.silent && !glimpse.evidence,
  };
}

export function peekArtifact(
  engine: CivilizationEngine,
  artifactId: string
): SurvivingTrace {
  const art = engine.presence.artifacts[artifactId];
  if (!art) {
    return { key: `void-${artifactId}`, evidence: null, silent: true };
  }

  const resolved = resolveArtifact(art, engine.emergence);
  const trace = {
    id: resolved.id,
    kind: resolved.kind,
    medium: resolved.medium,
    fields: resolved.fields,
    lines: resolved.lines,
    image: resolved.image,
    anchorEntityId: resolved.anchorEntityId,
    entityRefs: resolved.entityRefs,
    artifactRefs: resolved.artifactRefs,
    leaks: resolved.leaks,
    sinceTick: resolved.sinceTick,
  };

  return {
    key: `peek-${artifactId}`,
    evidence: traceToEvidence(trace),
    silent: false,
    revision: artifactRevision(engine.emergence, artifactId),
  };
}
