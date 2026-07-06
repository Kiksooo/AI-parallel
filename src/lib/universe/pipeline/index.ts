import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { UniverseCompiler } from "@/lib/universe/compiler";
import type { MysteryVault } from "@/lib/universe/mystery/types";
import type { WorldField } from "@/lib/universe/systems";

export interface BuiltUniverse {
  graph: EntityGraph;
  mystery: MysteryVault;
  field: WorldField;
}

/**
 * Another reality — compiled fully before anyone arrives.
 */
export function buildUniverse(world: WorldPreview): BuiltUniverse {
  const compiled = UniverseCompiler.compile(world);
  return { graph: compiled.graph, mystery: compiled.mystery, field: compiled.field };
}

export { UniverseCompiler } from "@/lib/universe/compiler";
export type { CompiledUniverse } from "@/lib/universe/compiler";
