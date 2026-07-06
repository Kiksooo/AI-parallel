import type { CivilizationChronicle, Era, HistoricalRecord } from "@/lib/universe/history/types";

export type MemoryLayer = "geological" | "biological" | "cultural" | "political";

export interface MemoryNode {
  id: string;
  layer: MemoryLayer;
  year: number;
  title: string;
  fragment: string;
  parents: string[];
}

export interface CivilizationMemory {
  geological: MemoryNode[];
  biological: MemoryNode[];
  cultural: MemoryNode[];
  political: MemoryNode[];
  /** entityId → deepest memory roots */
  entityRoots: Record<string, string[]>;
}

const ERA_LAYER: Record<Era, MemoryLayer> = {
  seed: "geological",
  physics: "geological",
  planet: "geological",
  continents: "geological",
  oceans: "geological",
  climate: "geological",
  resources: "geological",
  plants: "biological",
  species: "biological",
  settlements: "cultural",
  languages: "cultural",
  kingdoms: "political",
  religions: "cultural",
  cultures: "cultural",
  wars: "political",
  trade: "political",
  technology: "political",
  empires: "political",
  collapse: "political",
  companies: "political",
  internet: "cultural",
  memes: "cultural",
  politics: "political",
  modern: "political",
  news: "political",
};

export function buildMemory(chronicle: CivilizationChronicle): CivilizationMemory {
  const geological: MemoryNode[] = [];
  const biological: MemoryNode[] = [];
  const cultural: MemoryNode[] = [];
  const political: MemoryNode[] = [];
  const entityRoots: Record<string, string[]> = {};

  for (const record of chronicle.records) {
    const layer = ERA_LAYER[record.era] ?? "political";
    const node: MemoryNode = {
      id: record.id,
      layer,
      year: record.year,
      title: record.title,
      fragment: record.summary.slice(0, 120),
      parents: record.parents,
    };

    switch (layer) {
      case "geological":
        geological.push(node);
        break;
      case "biological":
        biological.push(node);
        break;
      case "cultural":
        cultural.push(node);
        break;
      case "political":
        political.push(node);
        break;
    }

    if (record.entityId) {
      const chain = ancestryChain(record, chronicle);
      entityRoots[record.entityId] = chain.map((r) => r.id);
    }
  }

  for (const scar of chronicle.scars) {
    const parent = chronicle.ledger.get(scar.fromRecordId);
    const layer = parent ? ERA_LAYER[parent.era] : "geological";
    const node: MemoryNode = {
      id: scar.id,
      layer,
      year: scar.year,
      title: scar.title,
      fragment: scar.summary,
      parents: [scar.fromRecordId],
    };
    if (layer === "geological") geological.push(node);
    else if (layer === "biological") biological.push(node);
    else if (layer === "cultural") cultural.push(node);
    else political.push(node);
  }

  return { geological, biological, cultural, political, entityRoots };
}

export function layersBeneath(
  entityId: string,
  memory: CivilizationMemory
): string[] {
  const rootIds = memory.entityRoots[entityId] ?? [];
  const lines: string[] = [];

  const pick = (layer: MemoryNode[], label: string) => {
    const node = layer.find((n) => rootIds.includes(n.id)) ?? layer[layer.length - 1];
    if (node) lines.push(`${label}: ${node.title}. ${node.fragment.slice(0, 70)}`);
  };

  pick(memory.geological, "Beneath");
  pick(memory.biological, "Life layer");
  pick(memory.cultural, "Culture layer");
  pick(memory.political, "Power layer");

  return lines.slice(0, 4);
}

function ancestryChain(
  record: HistoricalRecord,
  chronicle: CivilizationChronicle
): HistoricalRecord[] {
  const chain: HistoricalRecord[] = [record];
  const seen = new Set([record.id]);
  const frontier = [...record.parents];

  while (frontier.length && chain.length < 20) {
    const pid = frontier.shift()!;
    if (seen.has(pid)) continue;
    seen.add(pid);
    const parent = chronicle.ledger.get(pid);
    if (!parent) continue;
    chain.push(parent);
    frontier.push(...parent.parents);
  }

  return chain.sort((a, b) => a.year - b.year);
}
