import type { Entity, EntityGraph, EntityType } from "@/lib/entity-graph/types";
import { getRelatedEntities } from "@/lib/entity-graph/build-entity-graph";

const INFLUENCE: Partial<Record<EntityType, EntityType[]>> = {
  person: ["company", "party", "book", "news", "religion", "meme"],
  company: ["product", "city", "advertisement", "news", "person"],
  conflict: ["city", "country", "news", "person", "event"],
  religion: ["person", "city", "meme", "book", "party"],
  city: ["district", "company", "person", "event"],
  party: ["election", "person", "conflict", "news"],
  discovery: ["company", "system", "book", "city"],
  meme: ["person", "song", "network", "news"],
  election: ["person", "party", "scandal", "news"],
  scandal: ["company", "person", "news", "conflict"],
  country: ["city", "conflict", "company"],
  book: ["person", "religion", "meme", "movie"],
  movie: ["person", "studio", "meme", "city"],
  product: ["company", "advertisement", "meme"],
  system: ["company", "person", "news", "election"],
};

export function pickInfluenced(
  graph: EntityGraph,
  actor: Entity,
  rng: () => number
): Entity | null {
  const targets = INFLUENCE[actor.type] ?? ["person", "news", "city"];
  const related = getRelatedEntities(graph, actor);
  const pool = related.filter((e) => targets.includes(e.type));

  if (pool.length) return pool[Math.floor(rng() * pool.length)];

  const all = Object.values(graph.entities).filter(
    (e) => e.id !== actor.id && e.type !== "world" && targets.includes(e.type)
  );
  return all.length ? all[Math.floor(rng() * all.length)] : null;
}

export function ecologyWeight(entity: Entity, life: { vitality: number; tension: number }): number {
  let w = life.vitality + life.tension * 0.5;
  if (["person", "company", "conflict", "news", "meme"].includes(entity.type)) w += 2;
  if (entity.id.startsWith("mystery/")) w += 1;
  return w;
}
