import type { EntityGraph } from "@/lib/entity-graph/types";
import type { Evidence } from "@/lib/universe/evidence/types";
import type { Glimpse } from "@/lib/universe/types";
import type { LeakedTrace, WorldPresence } from "./types";

type Rng = () => number;

export interface Intersection {
  evidence: Evidence | null;
  leaks: string[];
  late: string;
  silent: boolean;
  nextRef?: { token: string; label: string };
}

/**
 * The explorer intersects reality. Nothing is generated here.
 */
export function intersect(
  presence: WorldPresence,
  graph: EntityGraph,
  focusId: string | null,
  witnessed: Set<string>,
  simTick: number,
  issueToken: (id: string) => string,
  rng: Rng
): Intersection {
  const late = lateFeeling(presence, witnessed, simTick);
  const pool = candidates(presence, graph, focusId, witnessed);

  if (!pool.length) {
    return { evidence: null, leaks: [], late, silent: rng() < 0.35 };
  }

  pool.sort((a, b) => a.sinceTick - b.sinceTick);
  const trace = pool[0];

  const evidence: Evidence = {
    id: trace.id,
    kind: trace.kind,
    lines: trace.lines,
  };

  let nextRef: Intersection["nextRef"];
  const unwitnessedLeak = trace.leaks
    .map((title) => {
      const ent = Object.values(graph.entities).find((e) => e.title === title);
      return ent;
    })
    .find((e) => e && !witnessed.has(`leak/${e.id}`));

  if (unwitnessedLeak && rng() > 0.38) {
    nextRef = {
      token: issueToken(unwitnessedLeak.id),
      label: unwitnessedLeak.title.slice(0, 28),
    };
  } else {
    const neighbor = pool.find((t) => t.id !== trace.id);
    if (neighbor && graph.entities[neighbor.anchorEntityId] && rng() > 0.5) {
      const e = graph.entities[neighbor.anchorEntityId];
      nextRef = {
        token: issueToken(e.id),
        label: e.title.slice(0, 28),
      };
    }
  }

  return {
    evidence,
    leaks: trace.leaks.slice(0, 4),
    late,
    silent: false,
    nextRef,
  };
}

function candidates(
  presence: WorldPresence,
  graph: EntityGraph,
  focusId: string | null,
  witnessed: Set<string>
): LeakedTrace[] {
  return presence.traces.filter((t) => {
    if (witnessed.has(t.id)) return false;
    if (!focusId) return true;

    if (t.anchorEntityId === focusId) return true;

    const focus = graph.entities[focusId];
    if (!focus) return false;

    if (t.leaks.some((l) => l === focus.title)) return true;

    if (focus.related.some((r) => r.id === t.anchorEntityId)) return true;

    const anchor = graph.entities[t.anchorEntityId];
    if (anchor?.related.some((r) => r.id === focusId)) return true;

    return false;
  });
}

function lateFeeling(
  presence: WorldPresence,
  witnessed: Set<string>,
  simTick: number
): string {
  const total = presence.traces.length;
  const seen = witnessed.size;
  const passed = presence.traces.filter(
    (t) => t.sinceTick < simTick && !witnessed.has(t.id)
  ).length;

  const unseen = total - seen;
  const pool = [
    `··· ${unseen} traces · ${passed} already passed`,
    `··· ${presence.entityCount * 90 + total} indexed · remainder off-record`,
    `··· intersected at t${simTick}`,
    `··· millions unwitnessed`,
  ];

  return pool[Math.min(passed % pool.length, pool.length - 1)];
}

export function toGlimpse(key: string, hit: Intersection): Glimpse {
  return {
    key,
    evidence: hit.evidence,
    implication: hit.late,
    leaks: hit.leaks.length ? hit.leaks : undefined,
    trace: hit.nextRef,
    silent: hit.silent && !hit.evidence,
  };
}
