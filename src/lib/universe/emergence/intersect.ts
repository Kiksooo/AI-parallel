import type { Evidence } from "@/lib/universe/evidence/types";
import type { Glimpse } from "@/lib/universe/types";
import type { EmergenceState } from "./state";
import { resolvedTraces } from "./resolve";
import type { LeakedTrace, WorldPresence } from "./types";
import { traceToEvidence } from "./evidence";
import { weightForMedium } from "@/lib/universe/preservation";
import { PreservationEngine } from "@/lib/universe/preservation";

type Rng = () => number;

export interface Intersection {
  evidence: Evidence | null;
  silent: boolean;
}

/**
 * Retrieve evidence from the object graph. Links pass through artifacts only.
 */
export function intersect(
  presence: WorldPresence,
  focusArtifactId: string | null,
  witnessed: Set<string>,
  _simTick: number,
  rng: Rng,
  emergence?: EmergenceState
): Intersection {
  const traces = emergence
    ? resolvedTraces(presence.traces, presence.artifacts, emergence)
    : presence.traces;

  const unwitnessed = traces.filter((t) => !witnessed.has(t.id));
  let pool: LeakedTrace[] = [];

  if (focusArtifactId) {
    const current = traces.find((t) => t.id === focusArtifactId);
    if (current?.artifactRefs.length) {
      pool = current.artifactRefs
        .map((id) => traces.find((t) => t.id === id))
        .filter((t): t is LeakedTrace => Boolean(t && !witnessed.has(t.id)));
    }
  }

  if (!pool.length) pool = unwitnessed;

  if (!pool.length) {
    return { evidence: null, silent: rng() < 0.35 };
  }

  const entry = PreservationEngine.entryMedia(presence.preservation);
  pool.sort((a, b) => {
    const wa = weightForMedium(a.medium, presence.preservation);
    const wb = weightForMedium(b.medium, presence.preservation);
    const ea = entry.includes(a.medium) ? 0.15 : 0;
    const eb = entry.includes(b.medium) ? 0.15 : 0;
    return wb + eb - (wa + ea) || a.sinceTick - b.sinceTick;
  });

  const chosen = pool[Math.min(Math.floor(rng() * 3), pool.length - 1)];

  return {
    evidence: traceToEvidence(chosen),
    silent: false,
  };
}

export function toGlimpse(key: string, hit: Intersection): Glimpse {
  return {
    key,
    evidence: hit.evidence,
    silent: hit.silent && !hit.evidence,
  };
}
