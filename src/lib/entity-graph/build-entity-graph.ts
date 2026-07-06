import type { WorldPreview } from "@/types/world";
import type { Entity, EntityGraph } from "./types";
import { buildUniverse } from "@/lib/universe/pipeline";

export function buildEntityGraph(world: WorldPreview): EntityGraph {
  return buildUniverse(world).graph;
}

export function getEntity(graph: EntityGraph, id: string): Entity | null {
  return graph.entities[id] ?? null;
}

export function getRelatedEntities(
  graph: EntityGraph,
  entity: Entity
): Array<Entity & { relationLabel: string }> {
  return entity.related
    .map((rel) => {
      const target = graph.entities[rel.id];
      if (!target) return null;
      return { ...target, relationLabel: rel.label };
    })
    .filter(Boolean) as Array<Entity & { relationLabel: string }>;
}

export function groupRelatedByType(
  related: Array<Entity & { relationLabel: string }>
): Record<string, Array<Entity & { relationLabel: string }>> {
  const groups: Record<string, Array<Entity & { relationLabel: string }>> = {};
  for (const item of related) {
    if (!groups[item.type]) groups[item.type] = [];
    groups[item.type].push(item);
  }
  return groups;
}
