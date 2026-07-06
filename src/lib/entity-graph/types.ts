export type EntityType =
  | "world"
  | "country"
  | "city"
  | "district"
  | "place"
  | "building"
  | "company"
  | "cafe"
  | "university"
  | "museum"
  | "person"
  | "product"
  | "advertisement"
  | "news"
  | "event"
  | "movie"
  | "book"
  | "review"
  | "studio"
  | "publisher"
  | "system"
  | "network"
  | "meme"
  | "scandal"
  | "party"
  | "election"
  | "conflict"
  | "religion"
  | "sport"
  | "song"
  | "discovery";

export interface EntityRelation {
  id: string;
  label: string;
}

export interface Entity {
  id: string;
  type: EntityType;
  title: string;
  summary: string;
  image?: string;
  attributes: Record<string, string>;
  related: EntityRelation[];
}

export interface EntityGraph {
  rootId: string;
  entities: Record<string, Entity>;
}

export const PLACE_TYPES: EntityType[] = [
  "country",
  "city",
  "district",
  "place",
  "building",
  "cafe",
  "university",
  "museum",
];

export const PEOPLE_TYPES: EntityType[] = ["person"];

export const EVENT_TYPES: EntityType[] = [
  "event",
  "election",
  "conflict",
  "scandal",
  "sport",
  "discovery",
];

export const MEDIA_TYPES: EntityType[] = [
  "movie",
  "book",
  "review",
  "song",
  "meme",
  "news",
];

export const ORG_TYPES: EntityType[] = [
  "company",
  "studio",
  "publisher",
  "party",
  "product",
  "advertisement",
  "religion",
];
