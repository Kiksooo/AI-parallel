import type { Entity, EntityGraph, EntityType } from "./types";

export function linkEntities(
  graph: EntityGraph,
  fromId: string,
  toId: string,
  fromLabel: string,
  toLabel: string
): void {
  const from = graph.entities[fromId];
  const to = graph.entities[toId];
  if (!from || !to) return;
  if (!from.related.some((r) => r.id === toId)) {
    from.related.push({ id: toId, label: fromLabel });
  }
  if (!to.related.some((r) => r.id === fromId)) {
    to.related.push({ id: fromId, label: toLabel });
  }
}

export function addEntity(
  graph: EntityGraph,
  id: string,
  type: EntityType,
  title: string,
  summary: string,
  attributes: Record<string, string> = {}
): Entity {
  const entity: Entity = {
    id,
    type,
    title,
    summary,
    attributes,
    related: [],
  };
  graph.entities[id] = entity;
  return entity;
}

export function entityExists(graph: EntityGraph, id: string): boolean {
  return Boolean(graph.entities[id]);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

export function excerpt(text: string, max = 160): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const last = cut.lastIndexOf(" ");
  return `${cut.slice(0, last > 0 ? last : max)}…`;
}

export function rotate<T>(items: T[], offset: number, count: number): T[] {
  if (!items.length) return [];
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(items[(offset + i) % items.length]);
  }
  return result;
}

export function entitiesByTypes(
  graph: EntityGraph,
  types: EntityType[],
  excludeId?: string
): Entity[] {
  return Object.values(graph.entities).filter(
    (e) => types.includes(e.type) && e.id !== excludeId
  );
}
