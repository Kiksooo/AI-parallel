import type { CivilizationChronicle, HistoricalRecord, Scar } from "@/lib/universe/history/types";

/** Reality layers — exist whether or not anything is ever rendered. */
export interface UniverseLayers {
  planet: HistoricalRecord[];
  continents: HistoricalRecord[];
  oceans: HistoricalRecord[];
  climate: HistoricalRecord[];
  resources: HistoricalRecord[];
  plants: HistoricalRecord[];
  species: HistoricalRecord[];
  settlements: HistoricalRecord[];
  migrations: HistoricalRecord[];
  languages: HistoricalRecord[];
  kingdoms: HistoricalRecord[];
  religions: HistoricalRecord[];
  cultures: HistoricalRecord[];
  wars: HistoricalRecord[];
  trade: HistoricalRecord[];
  economy: HistoricalRecord[];
  technology: HistoricalRecord[];
  empires: HistoricalRecord[];
  collapses: HistoricalRecord[];
  cities: HistoricalRecord[];
  companies: HistoricalRecord[];
  politics: HistoricalRecord[];
  news: HistoricalRecord[];
  /** What nobody remembers anymore */
  forgotten: Scar[];
}

export function extractLayers(chronicle: CivilizationChronicle): UniverseLayers {
  const byKind = (kinds: HistoricalRecord["kind"][]) =>
    chronicle.records.filter((r) => kinds.includes(r.kind));

  const settlements = byKind(["settlement", "city"]);
  const migrations = chronicle.records.filter(
    (r) =>
      r.kind === "trade_route" ||
      r.title.toLowerCase().includes("migrat") ||
      r.summary.toLowerCase().includes("migrat")
  );

  return {
    planet: byKind(["planet", "physics"]),
    continents: byKind(["continent"]),
    oceans: byKind(["ocean"]),
    climate: byKind(["climate"]),
    resources: byKind(["resource"]),
    plants: byKind(["plant"]),
    species: byKind(["species"]),
    settlements,
    migrations,
    languages: byKind(["language"]),
    kingdoms: byKind(["kingdom", "empire"]),
    religions: byKind(["religion"]),
    cultures: byKind(["culture", "meme"]),
    wars: byKind(["war"]),
    trade: byKind(["trade_route"]),
    economy: byKind(["trade_route", "company", "resource"]),
    technology: byKind(["invention"]),
    empires: byKind(["empire"]),
    collapses: byKind(["collapse"]),
    cities: byKind(["city"]),
    companies: byKind(["company"]),
    politics: byKind(["law", "system"]),
    news: byKind(["news"]),
    forgotten: chronicle.scars,
  };
}

export function layerSummary(layers: UniverseLayers): string {
  return [
    `${layers.species.length} species`,
    `${layers.languages.length} languages`,
    `${layers.religions.length} religions`,
    `${layers.cities.length} cities`,
    `${layers.wars.length} wars`,
    `${layers.forgotten.length} forgotten`,
  ].join(" · ");
}
