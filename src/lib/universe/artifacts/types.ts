import type { EvidenceKind } from "@/lib/universe/evidence/types";
import type { ObjectFields } from "./fields";

export type ArtifactMedium =
  | "newspaper"
  | "photo"
  | "painting"
  | "museum_label"
  | "audio"
  | "film_still"
  | "advertisement"
  | "transcript"
  | "passport"
  | "map"
  | "ticket"
  | "receipt"
  | "menu"
  | "weather"
  | "letter"
  | "diary"
  | "notebook"
  | "textbook"
  | "recipe"
  | "form"
  | "poster"
  | "magazine"
  | "ballot"
  | "missing_poster"
  | "drawing"
  | "schedule"
  | "broadcast"
  | "road_sign"
  | "frequency"
  | "invoice"
  | "shopping_list"
  | "website"
  | "qr"
  | "monument"
  | "postcard"
  | "catalog_card"
  | "shipping_manifest"
  | "identity_card"
  | "coin"
  | "currency"
  | "cassette"
  | "police_report"
  | "diagram"
  | "satellite"
  | "gravestone"
  | "stamp";

export interface CompiledArtifact {
  id: string;
  medium: ArtifactMedium;
  kind: EvidenceKind;
  fields: ObjectFields;
  lines: string[];
  image?: string;
  imagePrompt?: string;
  anchorEntityId: string;
  entityRefs: string[];
  artifactRefs: string[];
  leaks: string[];
  sinceTick: number;
}

export interface ArtifactArchive {
  worldKey: string;
  artifacts: Record<string, CompiledArtifact>;
  byEntity: Record<string, string[]>;
  traces: CompiledArtifact[];
  entityCount: number;
}

export const MEDIUM_KIND: Record<ArtifactMedium, EvidenceKind> = {
  newspaper: "poster",
  photo: "photograph",
  painting: "drawing",
  museum_label: "monument",
  audio: "recording",
  film_still: "photograph",
  advertisement: "poster",
  transcript: "recording",
  passport: "passport",
  map: "drawing",
  ticket: "ticket",
  receipt: "receipt",
  menu: "shopping_list",
  weather: "weather",
  letter: "passport",
  diary: "drawing",
  notebook: "shopping_list",
  textbook: "schedule",
  recipe: "shopping_list",
  form: "invoice",
  poster: "poster",
  magazine: "poster",
  ballot: "ticket",
  missing_poster: "poster",
  drawing: "drawing",
  schedule: "schedule",
  broadcast: "frequency",
  road_sign: "road_sign",
  frequency: "frequency",
  invoice: "invoice",
  shopping_list: "shopping_list",
  website: "website",
  qr: "qr",
  monument: "monument",
  postcard: "photograph",
  catalog_card: "monument",
  shipping_manifest: "invoice",
  identity_card: "passport",
  coin: "receipt",
  currency: "receipt",
  cassette: "poster",
  police_report: "recording",
  diagram: "drawing",
  satellite: "photograph",
  gravestone: "monument",
  stamp: "ticket",
};

export const VISUAL_MEDIA = new Set<ArtifactMedium>([
  "photo",
  "painting",
  "film_still",
  "poster",
  "advertisement",
  "magazine",
  "map",
  "missing_poster",
  "drawing",
  "postcard",
  "satellite",
  "cassette",
]);
