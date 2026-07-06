import type { ArtifactMedium } from "./types";

export type ObjectFields = Record<string, string>;

const FIELD_KEYS: Partial<Record<ArtifactMedium, string[]>> = {
  ticket: ["header", "event", "venue", "datetime"],
  passport: ["nation", "name", "number", "issued"],
  newspaper: ["masthead", "date", "headline", "column"],
  receipt: ["vendor", "divider", "item", "total"],
  menu: ["establishment", "course", "dish", "price"],
  weather: ["station", "reading", "note"],
  museum_label: ["object", "period", "material", "inventory"],
  map: ["title", "region", "scale", "year"],
  photo: ["subject", "location", "negative", "note"],
  poster: ["title", "subtitle", "tag", "year"],
  letter: ["from", "to", "date", "mark"],
  diary: ["date", "entry", "mood"],
  invoice: ["number", "party", "due", "amount"],
  form: ["code", "subject", "year", "status"],
  ballot: ["header", "race", "candidate", "sequence"],
  transcript: ["court", "case", "date", "status"],
  advertisement: ["headline", "offer", "badge"],
  schedule: ["venue", "time", "event", "room"],
  broadcast: ["frequency", "program", "time", "mode"],
  monument: ["name", "year", "inscription"],
  postcard: ["place", "message", "stamp", "posted"],
  catalog_card: ["collection", "entry", "author", "call"],
  shipping_manifest: ["vessel", "origin", "cargo", "date"],
  identity_card: ["issuer", "name", "id", "expires"],
  coin: ["denomination", "mint", "year", "metal"],
  currency: ["note", "value", "bank", "series"],
  cassette: ["artist", "title", "label", "year"],
  notebook: ["owner", "page", "subject", "note"],
  police_report: ["file", "incident", "location", "status"],
  diagram: ["figure", "caption", "source", "plate"],
  satellite: ["orbit", "sector", "resolution", "pass"],
  gravestone: ["name", "years", "epitaph"],
  stamp: ["issue", "value", "post", "year"],
  road_sign: ["place", "direction", "distance"],
  missing_poster: ["alert", "name", "last", "contact"],
  film_still: ["production", "credit", "year"],
  painting: ["title", "medium", "mark"],
  magazine: ["title", "issue", "feature", "year"],
  textbook: ["title", "chapter", "topic", "year"],
  recipe: ["dish", "ingredient", "ingredient2", "method"],
  frequency: ["band", "source", "mode"],
  website: ["host", "page", "stat"],
  qr: ["pattern", "id", "label"],
  drawing: ["subject", "sheet", "medium", "year"],
  audio: ["reel", "title", "duration", "format"],
};

export function linesToFields(
  medium: ArtifactMedium,
  lines: string[]
): ObjectFields {
  const keys = FIELD_KEYS[medium] ?? ["a", "b", "c", "d"];
  const fields: ObjectFields = {};
  for (let i = 0; i < keys.length; i++) {
    if (lines[i]) fields[keys[i]] = lines[i];
  }
  for (let i = keys.length; i < lines.length; i++) {
    fields[`note${i}`] = lines[i];
  }
  return fields;
}

export function fieldsToLines(fields: ObjectFields): string[] {
  return Object.values(fields).filter(Boolean);
}

export function linkablePhrases(fields: ObjectFields): string[] {
  const skip = new Set(["divider", "pattern", "mark", "note", "badge", "mode"]);
  return Object.entries(fields)
    .filter(([k]) => !skip.has(k) && !k.startsWith("note"))
    .map(([, v]) => v.trim())
    .filter((v) => v.length > 3);
}
