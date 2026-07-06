import type { CompiledUniverse } from "@/lib/universe/compiler";
import type { EvidenceKind } from "@/lib/universe/evidence/types";
import type { CompiledArtifact } from "@/lib/universe/artifacts/types";
import { worldKey } from "@/lib/universe/living/persist";
import { compileSeams } from "@/lib/universe/phenomenon/compile-seams";
import type { LeakedTrace, WorldPresence } from "./types";

/**
 * Index what survived — the browser only retrieves from the compiled archive.
 */
export function compilePresence(compiled: CompiledUniverse): WorldPresence {
  const { world, graph, memory, preservation, archive } = compiled;

  const traces: LeakedTrace[] = archive.traces.map((art) =>
    artifactToTrace(art)
  );

  const seams = compileSeams(world, graph, memory, compiled.seed.hash);

  return {
    worldKey: worldKey(world),
    traces,
    artifacts: archive.artifacts,
    byEntity: archive.byEntity,
    entityCount: archive.entityCount,
    preservation,
    seams,
  };
}

function artifactToTrace(art: CompiledArtifact): LeakedTrace {
  return {
    id: art.id,
    kind: art.kind as EvidenceKind,
    medium: art.medium,
    fields: art.fields,
    lines: art.lines,
    image: art.image,
    anchorEntityId: art.anchorEntityId,
    entityRefs: art.entityRefs,
    artifactRefs: art.artifactRefs,
    leaks: art.leaks,
    sinceTick: art.sinceTick,
  };
}
