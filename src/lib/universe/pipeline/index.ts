import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { simulateCivilization } from "@/lib/universe/history/simulate";
import { weaveMysteries } from "@/lib/universe/mystery";
import type { MysteryVault } from "@/lib/universe/mystery/types";

export interface BuiltUniverse {
  graph: EntityGraph;
  mystery: MysteryVault;
}

/**
 * Another reality — older than its records, never fully knowable.
 *
 *   History grows (internal) → Mystery woven → Explorer arrives
 *
 * The explorer receives fragments, not answers.
 */
export function buildUniverse(world: WorldPreview): BuiltUniverse {
  const { graph, chronicle } = simulateCivilization(world);
  const mystery = weaveMysteries(graph, world, chronicle.seed);
  return { graph, mystery };
}
