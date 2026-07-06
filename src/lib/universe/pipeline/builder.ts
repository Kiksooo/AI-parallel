import type { WorldPreview } from "@/types/world";
import type { Entity, EntityGraph, EntityType } from "@/lib/entity-graph/types";

export type PendingLink = [string, string, string, string];

export class UniverseBuilder {
  readonly world: WorldPreview;
  readonly entities: Record<string, Entity> = {};
  readonly pendingLinks: PendingLink[] = [];

  peopleIds: string[] = [];
  companyIds: string[] = [];
  eventIds: string[] = [];
  placeIds: string[] = [];

  constructor(world: WorldPreview) {
    this.world = world;
  }

  make(
    id: string,
    type: EntityType,
    title: string,
    summary: string,
    attributes: Record<string, string> = {}
  ): string {
    this.entities[id] = {
      id,
      type,
      title,
      summary,
      attributes,
      related: [],
    };
    return id;
  }

  relate(fromId: string, toId: string, fromLabel: string, toLabel: string): void {
    this.pendingLinks.push([fromId, toId, fromLabel, toLabel]);
  }

  trackPerson(id: string): void {
    if (!this.peopleIds.includes(id)) this.peopleIds.push(id);
  }

  trackCompany(id: string): void {
    if (!this.companyIds.includes(id)) this.companyIds.push(id);
  }

  trackEvent(id: string): void {
    if (!this.eventIds.includes(id)) this.eventIds.push(id);
  }

  trackPlace(id: string): void {
    if (!this.placeIds.includes(id)) this.placeIds.push(id);
  }

  buildGraph(): EntityGraph {
    return { rootId: "world", entities: this.entities };
  }
}

export function excerpt(text: string, max = 160): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const last = cut.lastIndexOf(" ");
  return `${cut.slice(0, last > 0 ? last : max)}…`;
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}
