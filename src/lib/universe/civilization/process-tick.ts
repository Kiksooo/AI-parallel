import type { EntityGraph } from "@/lib/entity-graph/types";
import type { CivilizationMemory } from "./memory";
import type { CivilizationProcesses, SurfaceSymptom } from "./types";

type Rng = () => number;

export function processTick(
  tick: number,
  processes: CivilizationProcesses,
  memory: CivilizationMemory,
  graph: EntityGraph,
  rng: Rng
): SurfaceSymptom[] {
  const symptoms: SurfaceSymptom[] = [];

  processes.geological.strain += (rng() - 0.48) * 0.08;
  processes.biological.drift += (rng() - 0.5) * 0.06;
  processes.cultural.divergence += (rng() - 0.45) * 0.07;
  processes.political.pressure += (rng() - 0.42) * 0.09;
  processes.political.tradeFlux += (rng() - 0.5) * 0.08;
  processes.political.reaction += (rng() - 0.4) * 0.1;

  clamp(processes);

  if (processes.geological.strain > 0.72) {
    const node = pick(memory.geological, rng);
    if (node) {
      symptoms.push(symptom(tick, "geological", node.fragment, node.id, rng));
    }
    processes.geological.strain *= 0.55;
  }

  if (processes.biological.drift > 0.68) {
    const node = pick(memory.biological, rng);
    if (node) {
      symptoms.push(symptom(tick, "biological", node.fragment, node.id, rng));
    }
    processes.biological.drift *= 0.5;
  }

  if (processes.cultural.divergence > 0.7) {
    const node = pick(memory.cultural, rng);
    if (node) {
      symptoms.push(symptom(tick, "cultural", node.fragment, node.id, rng));
    }
    processes.cultural.divergence *= 0.52;
  }

  if (processes.political.pressure > 0.65 || processes.political.reaction > 0.75) {
    const node = pick(memory.political, rng);
    const entity = pickSurfaceEntity(graph, memory, rng);
    if (node) {
      symptoms.push(
        symptom(
          tick,
          "political",
          node.fragment,
          node.id,
          rng,
          entity?.id
        )
      );
    }
    processes.political.pressure *= 0.48;
    processes.political.reaction *= 0.45;
  }

  if (processes.political.tradeFlux > 0.7) {
    const node =
      pick(
        memory.political.filter(
          (n) =>
            n.title.toLowerCase().includes("trade") ||
            n.fragment.toLowerCase().includes("trade")
        ),
        rng
      ) ?? pick(memory.political, rng);
    if (node) {
      symptoms.push(symptom(tick, "political", node.fragment, node.id, rng));
    }
    processes.political.tradeFlux *= 0.5;
  }

  return symptoms;
}

function symptom(
  tick: number,
  layer: SurfaceSymptom["layer"],
  line: string,
  rootId: string | undefined,
  rng: Rng,
  entityId?: string
): SurfaceSymptom {
  return {
    id: `sym/${tick}/${Math.floor(rng() * 9999)}`,
    tick,
    layer,
    line,
    rootIds: rootId ? [rootId] : [],
    entityId,
    seen: false,
  };
}

function pick<T>(arr: T[], rng: Rng): T | undefined {
  if (!arr.length) return undefined;
  return arr[Math.floor(rng() * arr.length)];
}

function pickSurfaceEntity(
  graph: EntityGraph,
  memory: CivilizationMemory,
  rng: Rng
) {
  const ids = Object.keys(memory.entityRoots).filter((id) => graph.entities[id]);
  if (!ids.length) return undefined;
  return graph.entities[ids[Math.floor(rng() * ids.length)]];
}

function clamp(p: CivilizationProcesses): void {
  for (const layer of Object.values(p)) {
    for (const key of Object.keys(layer)) {
      const k = key as keyof typeof layer;
      layer[k] = Math.max(0, Math.min(1, layer[k] as number));
    }
  }
}
