import type { EntityGraph, EntityType } from "./types";
import {
  EVENT_TYPES,
  MEDIA_TYPES,
  ORG_TYPES,
  PEOPLE_TYPES,
  PLACE_TYPES,
} from "./types";
import { entitiesByTypes, excerpt, rotate } from "./graph-mutations";
import { getRelatedEntities } from "./build-entity-graph";

export interface WanderItem {
  entityId: string;
  headline: string;
  dek?: string;
  meta: string;
}

export interface WanderSurface {
  happeningNow: WanderItem[];
  people: WanderItem[];
  places: WanderItem[];
  events: WanderItem[];
  media: WanderItem[];
  organizations: WanderItem[];
}

function toItem(
  entityId: string,
  headline: string,
  meta: string,
  dek?: string
): WanderItem {
  return { entityId, headline, meta, dek };
}

function pickCategory(
  graph: EntityGraph,
  entityId: string,
  types: EntityType[],
  pulse: number,
  meta: string,
  count = 6
): WanderItem[] {
  const direct = getRelatedEntities(graph, graph.entities[entityId]).filter((d) =>
    types.includes(d.type)
  );
  const pool = entitiesByTypes(graph, types, entityId);
  const seen = new Set<string>();
  const combined: Array<{ id: string; title: string; summary: string; label: string }> = [];

  for (const d of direct) {
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    combined.push({
      id: d.id,
      title: d.title,
      summary: d.summary,
      label: d.relationLabel,
    });
  }
  for (const e of pool) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    combined.push({ id: e.id, title: e.title, summary: e.summary, label: meta });
  }

  return rotate(combined, pulse, count).map((e) =>
    toItem(e.id, e.title, e.label, excerpt(e.summary, 100))
  );
}

export function buildWanderSurface(
  graph: EntityGraph,
  entityId: string,
  pulse: number
): WanderSurface {
  const entity = graph.entities[entityId];
  if (!entity) {
    return {
      happeningNow: [],
      people: [],
      places: [],
      events: [],
      media: [],
      organizations: [],
    };
  }

  const direct = getRelatedEntities(graph, entity);

  const pulseEntities = Object.values(graph.entities)
    .filter((e) => e.id.startsWith("pulse/") && e.id.includes(entityId))
    .map((e) => toItem(e.id, e.title, "Live", excerpt(e.summary, 100)));

  const happeningNow = [
    ...pulseEntities,
    ...rotate(direct, pulse, 6).map((e) =>
      toItem(e.id, e.title, e.relationLabel, excerpt(e.summary, 100))
    ),
  ].slice(0, 8);

  return {
    happeningNow,
    people: pickCategory(graph, entityId, PEOPLE_TYPES, pulse, "Person"),
    places: pickCategory(graph, entityId, PLACE_TYPES, pulse, "Place"),
    events: pickCategory(graph, entityId, EVENT_TYPES, pulse, "Event"),
    media: pickCategory(graph, entityId, MEDIA_TYPES, pulse, "Media"),
    organizations: pickCategory(graph, entityId, ORG_TYPES, pulse, "Organization"),
  };
}
