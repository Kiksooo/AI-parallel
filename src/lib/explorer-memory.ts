import type { Entity, EntityType } from "@/lib/entity-graph/types";

export const EXPLORER_KNOWLEDGE_KEY = "universe-explorer-knowledge";

/** @deprecated Legacy key */
export const EXPLORER_MEMORY_KEY = EXPLORER_KNOWLEDGE_KEY;

export interface MemoryFragment {
  id: string;
  text: string;
  atTick: number;
  entityId: string;
}

/** What the explorer personally knows — not what exists. */
export interface PersonalMemory {
  worldKey: string;
  fragments: MemoryFragment[];
  /** entityId → subjective recognition */
  recognition: Record<string, string>;
}

export function emptyKnowledge(worldKey: string): PersonalMemory {
  return { worldKey, fragments: [], recognition: {} };
}

export function loadExplorerKnowledge(worldKey: string): PersonalMemory {
  if (typeof window === "undefined") return emptyKnowledge(worldKey);
  try {
    const raw = sessionStorage.getItem(EXPLORER_KNOWLEDGE_KEY);
    if (!raw) return emptyKnowledge(worldKey);
    const parsed = JSON.parse(raw) as PersonalMemory;
    if (parsed.worldKey !== worldKey) return emptyKnowledge(worldKey);
    return {
      worldKey,
      fragments: parsed.fragments ?? [],
      recognition: parsed.recognition ?? {},
    };
  } catch {
    return emptyKnowledge(worldKey);
  }
}

export function saveExplorerKnowledge(memory: PersonalMemory): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(EXPLORER_KNOWLEDGE_KEY, JSON.stringify(memory));
}

export function clearMemory(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(EXPLORER_KNOWLEDGE_KEY);
}

export function recordEncounter(
  memory: PersonalMemory,
  entity: Entity,
  tick: number
): { memory: PersonalMemory; echoes: string[] } {
  const echoes: string[] = [];
  const prior = memory.recognition[entity.id];

  if (prior) {
    echoes.push(prior);
  } else {
    const line = recognitionLine(entity);
    memory = {
      ...memory,
      recognition: { ...memory.recognition, [entity.id]: line },
      fragments: [
        ...memory.fragments,
        {
          id: `mem/${entity.id}/${tick}`,
          text: line,
          atTick: tick,
          entityId: entity.id,
        },
      ].slice(-80),
    };
    echoes.push(line);
  }

  const related = memory.fragments.filter(
    (f) => f.entityId !== entity.id && fragmentResonates(f.text, entity)
  );
  if (related.length) {
    echoes.push(related[related.length - 1].text);
  }

  return { memory, echoes: [...new Set(echoes)].slice(0, 2) };
}

export function personalEchoes(
  memory: PersonalMemory,
  entityId: string | null
): string[] {
  if (!entityId) return [];
  const lines: string[] = [];
  const rec = memory.recognition[entityId];
  if (rec) lines.push(rec);

  const nearby = memory.fragments
    .filter((f) => f.entityId !== entityId)
    .slice(-3)
    .map((f) => f.text);
  lines.push(...nearby);

  return [...new Set(lines)].slice(0, 2);
}

function recognitionLine(entity: Entity): string {
  const t = entity.title.toLowerCase();
  switch (entity.type) {
    case "company":
      return `I recognize this company — ${t}.`;
    case "city":
    case "district":
    case "place":
      return `I heard this city mentioned elsewhere — ${t}.`;
    case "religion":
      return `I have seen this symbol before — ${t}.`;
    case "discovery":
    case "system":
      return `I know this name from somewhere — ${t}.`;
    case "news":
    case "meme":
      return `This keeps surfacing — ${t}.`;
    case "person":
      return `A face I almost remember — ${t}.`;
    default:
      return `Something familiar about ${t}.`;
  }
}

function fragmentResonates(fragment: string, entity: Entity): boolean {
  const words = entity.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  return words.some((w) => fragment.toLowerCase().includes(w));
}

// --- Legacy types for orphaned UI (not used on live path) ---

export type DiscoveryCategoryKey =
  | "people"
  | "places"
  | "organizations"
  | "events"
  | "media"
  | "technologies";

export interface JourneyStep {
  id: string;
  title: string;
}

export interface ExplorerMemory {
  discoveredIds: string[];
  journey: JourneyStep[];
  lastDiscovered: JourneyStep | null;
  categories: Record<DiscoveryCategoryKey, number>;
  uncoveredShown: string[];
}

export function emptyMemory(): ExplorerMemory {
  return {
    discoveredIds: [],
    journey: [{ id: "map", title: "World Map" }],
    lastDiscovered: null,
    categories: {
      people: 0,
      places: 0,
      organizations: 0,
      events: 0,
      media: 0,
      technologies: 0,
    },
    uncoveredShown: [],
  };
}

export function loadMemory(): ExplorerMemory {
  return emptyMemory();
}

export function saveMemory(_memory: ExplorerMemory): void {}

export function recordDiscovery(
  memory: ExplorerMemory,
  entity: Entity
): { memory: ExplorerMemory; moment: string | null } {
  const step: JourneyStep = { id: entity.id, title: entity.title };
  const isNew = !memory.discoveredIds.includes(entity.id);
  const journey =
    memory.journey[memory.journey.length - 1]?.id === entity.id
      ? memory.journey
      : [...memory.journey, step];
  return {
    memory: {
      ...memory,
      discoveredIds: isNew ? [...memory.discoveredIds, entity.id] : memory.discoveredIds,
      journey,
      lastDiscovered: step,
    },
    moment: null,
  };
}

export function resetJourneyToMap(memory: ExplorerMemory): ExplorerMemory {
  return { ...memory, journey: [{ id: "map", title: "World Map" }] };
}

export function resetJourneyToToday(memory: ExplorerMemory): ExplorerMemory {
  return resetJourneyToMap(memory);
}

export function pathLabel(journey: JourneyStep[]): string {
  return journey.map((s) => s.title).join(" → ");
}

export function breadcrumbLabel(journey: JourneyStep[]): string {
  return journey.map((s) => s.title).join(" / ");
}

export function categoryForType(_type: EntityType): DiscoveryCategoryKey | null {
  return null;
}
