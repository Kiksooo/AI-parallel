import type { Entity, EntityGraph, EntityType } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import type { EvidenceKind } from "@/lib/universe/evidence/types";
import type { LeakedTrace, WorldPresence } from "./types";
import { worldKey } from "@/lib/universe/living/persist";
import { compileSeams } from "@/lib/universe/phenomenon/compile-seams";

const TYPE_KIND: Partial<Record<EntityType, EvidenceKind>> = {
  company: "receipt",
  city: "weather",
  district: "road_sign",
  place: "photograph",
  building: "ticket",
  country: "monument",
  person: "passport",
  product: "receipt",
  advertisement: "poster",
  news: "poster",
  event: "ticket",
  election: "poster",
  conflict: "recording",
  religion: "monument",
  meme: "website",
  network: "frequency",
  system: "schedule",
  discovery: "photograph",
  book: "photograph",
  movie: "ticket",
  scandal: "recording",
  party: "poster",
  sport: "ticket",
  song: "frequency",
  cafe: "receipt",
  university: "schedule",
  museum: "photograph",
  world: "weather",
};

/**
 * Compile all traces from what already exists.
 * Nothing is created for the explorer — only indexed.
 */
export function compilePresence(
  world: WorldPreview,
  graph: EntityGraph,
  memory: CivilizationMemory
): WorldPresence {
  const traces: LeakedTrace[] = [];
  let tick = 0;

  for (const entity of Object.values(graph.entities)) {
    if (entity.id === "world") continue;
    const lines = extractLines(entity);
    if (!lines.length) continue;

    traces.push({
      id: `leak/${entity.id}`,
      kind: TYPE_KIND[entity.type] ?? "photograph",
      lines,
      anchorEntityId: entity.id,
      leaks: [],
      sinceTick: tick++,
    });
  }

  for (const node of [
    ...memory.geological,
    ...memory.biological,
    ...memory.cultural,
    ...memory.political,
  ]) {
    if (traces.some((t) => t.id === `leak/hist/${node.id}`)) continue;
    traces.push({
      id: `leak/hist/${node.id}`,
      kind: "monument",
      lines: [node.title.slice(0, 36), node.fragment.slice(0, 56)],
      anchorEntityId: node.id,
      leaks: [],
      sinceTick: tick++,
    });
  }

  weaveLeaks(traces, graph);

  const seams = compileSeams(world, graph, memory, hashWorldKey(world));

  return {
    worldKey: worldKey(world),
    traces,
    entityCount: Object.keys(graph.entities).length,
    seams,
  };
}

function hashWorldKey(world: WorldPreview): number {
  let h = world.year | 0;
  const s = `${world.premise}|${world.title}`;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function extractLines(entity: Entity): string[] {
  const lines: string[] = [];

  if (entity.title) {
    lines.push(entity.title.slice(0, 42));
  }

  const parts = entity.summary
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  for (const part of parts.slice(0, 2)) {
    lines.push(part.slice(0, 64));
  }

  for (const val of Object.values(entity.attributes)) {
    if (val && val.length > 2 && val.length < 48) {
      lines.push(val);
    }
  }

  return [...new Set(lines)].slice(0, 4);
}

/** Re-read what exists now — for return visits only. */
export function readLines(entity: Entity, layer = 0): string[] {
  const lines: string[] = [];
  if (entity.title) lines.push(entity.title.slice(0, 42));

  const parts = entity.summary
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);

  const start = layer % Math.max(1, parts.length);
  for (let i = 0; i < 2 && parts.length; i++) {
    lines.push(parts[(start + i) % parts.length].slice(0, 64));
  }

  for (const val of Object.values(entity.attributes)) {
    if (val && val.length > 2 && val.length < 48) lines.push(val);
  }

  return [...new Set(lines)].slice(0, 4);
}

/** Reality overlaps — nothing has a single owner. */
function weaveLeaks(traces: LeakedTrace[], graph: EntityGraph): void {
  const byEntity = new Map(traces.map((t) => [t.anchorEntityId, t]));

  for (const trace of traces) {
    const entity = graph.entities[trace.anchorEntityId];
    if (!entity) continue;

    const leakIds = new Set<string>();

    for (const rel of entity.related) {
      leakIds.add(rel.id);
    }

    const tokens = tokensFrom(trace.lines.join(" "));
    for (const other of traces) {
      if (other.id === trace.id) continue;
      const otherText = other.lines.join(" ").toLowerCase();
      for (const tok of tokens) {
        if (tok.length > 4 && otherText.includes(tok)) {
          leakIds.add(other.anchorEntityId);
          break;
        }
      }
    }

    trace.leaks = [...leakIds]
      .map((id) => graph.entities[id]?.title ?? id)
      .slice(0, 6);
  }

  for (const trace of traces) {
    for (const leakTitle of trace.leaks) {
      const other = traces.find(
        (t) =>
          graph.entities[t.anchorEntityId]?.title === leakTitle ||
          t.anchorEntityId === leakTitle
      );
      if (other && !other.leaks.includes(graph.entities[trace.anchorEntityId]?.title ?? "")) {
        const title = graph.entities[trace.anchorEntityId]?.title;
        if (title && other.leaks.length < 8) {
          other.leaks.push(title);
        }
      }
    }
  }

  void byEntity;
}

function tokensFrom(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\w]+/)
    .filter((w) => w.length > 4);
}
