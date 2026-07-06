import type { EntityGraph } from "@/lib/entity-graph/types";
import type { CompiledArtifact } from "@/lib/universe/artifacts/types";
import {
  linesToFields,
} from "@/lib/universe/artifacts/fields";
import type { LeakedTrace } from "./types";
import type { EmergenceState } from "./state";

export function applyEntityDrift(
  graph: EntityGraph,
  emergence: EmergenceState
): void {
  for (const [id, drift] of Object.entries(emergence.entityDrift)) {
    const entity = graph.entities[id];
    if (!entity) continue;
    if (drift.title) entity.title = drift.title;
    if (drift.attributes) {
      entity.attributes = { ...entity.attributes, ...drift.attributes };
    }
  }
}

export function resolveArtifact(
  artifact: CompiledArtifact,
  emergence: EmergenceState
): CompiledArtifact {
  const rev = emergence.revisions[artifact.id];
  let lines = [...artifact.lines];

  for (const drift of Object.values(emergence.entityDrift)) {
    if (drift.formerTitle && drift.title) {
      lines = lines.map((line) =>
        line.includes(drift.formerTitle!)
          ? line.replaceAll(drift.formerTitle!, drift.title!)
          : line
      );
    }
  }

  if (rev?.linePatches) {
    lines = lines.map((line, i) => rev.linePatches![i] ?? line);
  }
  if (rev?.appendedLines?.length) {
    lines = [...lines, ...rev.appendedLines];
  }

  const fields = linesToFields(artifact.medium, lines);
  return { ...artifact, lines, fields };
}

export function resolveTrace(
  trace: LeakedTrace,
  artifacts: Record<string, CompiledArtifact>,
  emergence: EmergenceState
): LeakedTrace {
  const base = artifacts[trace.id];
  const resolved = base ? resolveArtifact(base, emergence) : trace;
  const leaks = resolved.leaks.map((title) => {
    for (const drift of Object.values(emergence.entityDrift)) {
      if (drift.formerTitle === title && drift.title) return drift.title;
    }
    return title;
  });

  return {
    ...trace,
    fields: resolved.fields ?? linesToFields(trace.medium, resolved.lines),
    lines: resolved.lines,
    image: resolved.image,
    artifactRefs: base?.artifactRefs ?? trace.artifactRefs,
    leaks,
  };
}

export function resolvedTraces(
  traces: LeakedTrace[],
  artifacts: Record<string, CompiledArtifact>,
  emergence: EmergenceState
): LeakedTrace[] {
  return traces.map((t) => resolveTrace(t, artifacts, emergence));
}

export function artifactRevision(
  emergence: EmergenceState,
  artifactId: string
): number {
  return emergence.revisions[artifactId]?.tick ?? 0;
}
