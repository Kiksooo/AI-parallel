import type { CivilizationEngine } from "@/lib/universe/civilization/engine";
import type { Glimpse } from "@/lib/universe/types";
import { intersect, toGlimpse } from "@/lib/universe/emergence";
import { loadWitnessed, saveWitnessed } from "@/lib/universe/emergence/witness";
import {
  loadSeamState,
  maySurfaceSeam,
  pickSeam,
  saveSeamState,
  tickSeamState,
} from "@/lib/universe/phenomenon";
import { worldKey } from "@/lib/universe/living/persist";

export function observePresence(engine: CivilizationEngine): Glimpse {
  const { runtime, graph, presence } = engine;
  const key = worldKey(engine.world);
  const witnessed = loadWitnessed(key);
  const rng = () => engine.rand();

  let seamState = tickSeamState(loadSeamState(key));

  const hit = intersect(
    presence,
    graph,
    runtime.focusId,
    witnessed,
    runtime.simTick,
    (id) => engine.issueToken(id),
    rng
  );

  if (hit.evidence) {
    witnessed.add(hit.evidence.id);
    saveWitnessed(key, witnessed);
  }

  let seam = undefined;
  if (maySurfaceSeam(seamState) && presence.seams.length) {
    const picked = pickSeam(
      presence.seams,
      runtime.focusId,
      new Set(seamState.shown)
    );
    if (picked && rng() < 0.22) {
      seam = picked.ghost;
      seamState = {
        ...seamState,
        shown: [...seamState.shown, picked.id],
        lastAt: Date.now(),
      };
    }
  }

  saveSeamState(seamState);

  for (const s of runtime.symptoms.filter((x) => !x.seen).slice(-2)) {
    s.seen = true;
  }
  engine.persist();

  const glimpse = toGlimpse(
    `ix-${runtime.simTick}-${runtime.focusId ?? "void"}`,
    hit
  );

  if (seam) {
    return { ...glimpse, seam };
  }

  return glimpse;
}

/** @deprecated */
export const observeWonder = observePresence;
