import type { Entity, EntityGraph } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import { layersBeneath } from "@/lib/universe/civilization/memory";
import type { ArtifactMedium } from "./types";

export interface CulturalContext {
  world: WorldPreview;
  year: number;
  anchor: Entity;
  related: Entity[];
  layers: string[];
  tick: number;
  seed: number;
}

export function buildCulturalContext(
  world: WorldPreview,
  graph: EntityGraph,
  memory: CivilizationMemory,
  anchor: Entity,
  tick: number,
  seed: number
): CulturalContext {
  const related = anchor.related
    .map((r) => graph.entities[r.id])
    .filter((e): e is Entity => Boolean(e))
    .slice(0, 6);

  return {
    world,
    year: world.year,
    anchor,
    related,
    layers: layersBeneath(anchor.id, memory).slice(0, 4),
    tick,
    seed,
  };
}

export function imagePromptFromContext(
  ctx: CulturalContext,
  medium: ArtifactMedium
): string {
  const place = ctx.related.find((e) =>
    ["city", "place", "district", "building", "museum"].includes(e.type)
  );
  const person = ctx.related.find((e) => e.type === "person");
  const org = ctx.related.find((e) =>
    ["company", "party", "university", "museum"].includes(e.type)
  );

  const parts = [
    `Archive ${medium.replace(/_/g, " ")} from alternate civilization "${ctx.world.title}" (${ctx.year}).`,
    `Subject: ${ctx.anchor.title}.`,
    place ? `Location: ${place.title}.` : "",
    person ? `Figure: ${person.title}.` : "",
    org ? `Institution: ${org.title}.` : "",
    ctx.layers[0] ? `Historical layer: ${ctx.layers[0]}.` : "",
    `Premise divergence: ${ctx.world.premise.slice(0, 120)}.`,
    "Documentary, period-appropriate, worn archival quality.",
  ];

  return parts.filter(Boolean).join(" ");
}

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function clip(s: string, max: number): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

export function pad(n: number, len = 2): string {
  return String(n).padStart(len, "0");
}

export function pick<T>(items: T[], seed: number): T {
  return items[seed % items.length];
}

export function money(seed: number): string {
  return `${(seed % 90) + 1}.${pad((seed * 7) % 100)}`;
}

export function tokensFrom(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\w]+/)
    .filter((w) => w.length > 4);
}
