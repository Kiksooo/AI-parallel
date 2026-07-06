import type { WorldPreview } from "@/types/world";
import { LineageStore } from "./lineage";
import type { CivilizationChronicle, SimulatedUniverse } from "./types";
import { runGenesis, projectUniverse } from "@/lib/universe/systems";

/**
 * Reality is systems that create each other.
 * Chronicle and graph are projections — symptoms, not the body.
 */
export function simulateCivilization(world: WorldPreview): SimulatedUniverse {
  const field = runGenesis(world);
  const { chronicle, graph } = projectUniverse(world, field);

  return {
    field,
    graph,
    chronicle,
    lineage: new LineageStore(chronicle),
  };
}

export type { CivilizationChronicle, SimulatedUniverse };
