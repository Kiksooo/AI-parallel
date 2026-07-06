import type { WorldPreview } from "@/types/world";
import { buildMemory } from "@/lib/universe/civilization/memory";
import { simulateCivilization } from "@/lib/universe/history/simulate";
import { weaveMysteries } from "@/lib/universe/mystery/weave";
import { compilePreservation } from "@/lib/universe/preservation";
import { compileVisualLanguage } from "@/lib/universe/visual-language";
import { extractLayers } from "./layers";
import { revealArchive } from "./reveal-archive";
import { seedFromWorldPreview } from "./seed";
import type { CompiledUniverse } from "./types";

/**
 * Universe Compiler — systems create each other; symptoms are projected for the archive.
 */
export class UniverseCompiler {
  static compile(world: WorldPreview): CompiledUniverse {
    const seed = seedFromWorldPreview(world);
    const { field, graph, chronicle } = simulateCivilization(world);
    const layers = extractLayers(chronicle);
    const memory = buildMemory(chronicle);
    const mystery = weaveMysteries(graph, world, chronicle.seed);
    const material = compileVisualLanguage(world);
    const preservation = compilePreservation(world);
    const archive = revealArchive({
      world,
      graph,
      chronicle,
      layers,
      memory,
      preservation,
      material,
    });

    return {
      world,
      seed,
      field,
      chronicle,
      graph,
      layers,
      memory,
      mystery,
      material,
      preservation,
      archive,
    };
  }
}

export type { CompiledUniverse } from "./types";
export { extractLayers, layerSummary } from "./layers";
export type { UniverseLayers } from "./layers";
export { revealArchive } from "./reveal-archive";
export { seedFromWorldPreview } from "./seed";
export type { WorldSeed } from "./seed";
