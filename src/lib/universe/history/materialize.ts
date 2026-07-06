import type { WorldPreview } from "@/types/world";
import type { Entity, EntityGraph, EntityType } from "@/lib/entity-graph/types";
import { linkEntities } from "@/lib/entity-graph/graph-mutations";
import type { CivilizationChronicle, HistoricalRecord, Scar } from "./types";

const KIND_TO_TYPE: Partial<Record<HistoricalRecord["kind"], EntityType>> = {
  physics: "discovery",
  planet: "world",
  continent: "place",
  ocean: "place",
  climate: "place",
  resource: "product",
  plant: "discovery",
  species: "discovery",
  settlement: "district",
  language: "discovery",
  kingdom: "country",
  religion: "religion",
  culture: "system",
  person: "person",
  war: "conflict",
  trade_route: "system",
  invention: "discovery",
  empire: "country",
  collapse: "event",
  scar: "place",
  city: "city",
  company: "company",
  network: "network",
  meme: "meme",
  law: "system",
  news: "news",
  system: "system",
};

export function materializeGraph(
  world: WorldPreview,
  chronicle: CivilizationChronicle
): EntityGraph {
  const entities: Record<string, Entity> = {};
  const recordToEntity = new Map<string, string>();

  const worldEntity: Entity = {
    id: "world",
    type: "world",
    title: world.title,
    summary: world.overview,
    attributes: {
      tagline: world.tagline,
      year: String(chronicle.presentYear),
      premise: world.premise,
      seed: String(chronicle.seed),
    },
    related: [],
  };
  entities.world = worldEntity;

  for (const record of chronicle.records) {
    const entityId = assignEntityId(record, chronicle);
    record.entityId = entityId;
    recordToEntity.set(record.id, entityId);

    if (entities[entityId]) {
      mergeAncestry(entities[entityId], record, chronicle);
      continue;
    }

    entities[entityId] = {
      id: entityId,
      type: KIND_TO_TYPE[record.kind] ?? "event",
      title: record.title,
      summary: record.summary,
      attributes: ancestryAttributes(record, chronicle),
      related: [],
    };
  }

  materializeScars(chronicle, entities, recordToEntity);
  materializeModernExtras(world, entities, chronicle);
  linkAncestry(chronicle, entities, recordToEntity);
  weavePresent(entities);

  entities.world.attributes.chronicleLength = String(chronicle.records.length);
  entities.world.attributes.scars = String(chronicle.scars.length);

  return { rootId: "world", entities };
}

function assignEntityId(record: HistoricalRecord, chronicle: CivilizationChronicle): string {
  if (record.entityId) return record.entityId;

  const modernMap: Partial<Record<string, string>> = {
    Capital: "city/capital",
    "Industrial City": "city/industrial",
    "Cultural City": "city/cultural",
    "Tech City": "city/tech",
    "Coastal City": "city/coastal",
    Government: "system/government",
    Economy: "system/economy",
    Culture: "system/culture",
    Technology: "system/technology",
    "Daily Life": "system/daily-life",
    "The Network": "system/internet",
    "The Network Emerges": "system/internet",
    "Present Political Order": "system/government",
    "Border Tensions Escalate": "conflict/border",
    "Dominant Faith": "religion/primary",
  };

  if (modernMap[record.title]) return modernMap[record.title]!;

  if (record.kind === "person" && record.era === "modern") {
    const slug = record.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 48);
    return `person/${slug}`;
  }

  if (record.kind === "company") {
    const idx = chronicle.records.filter((r) => r.kind === "company").indexOf(record);
    return `company/${idx}`;
  }

  if (record.kind === "meme") {
    const idx = chronicle.records.filter((r) => r.kind === "meme").indexOf(record);
    return `meme/${idx}`;
  }

  if (record.kind === "news") {
    const idx = chronicle.records.filter((r) => r.kind === "news").indexOf(record);
    return `news/${idx}`;
  }

  if (record.kind === "kingdom") {
    const idx = chronicle.records.filter((r) => r.kind === "kingdom").indexOf(record);
    return `country/extinct-${idx}`;
  }

  if (record.kind === "empire") return "country/primary";

  if (record.kind === "invention") {
    const idx = chronicle.records.filter((r) => r.kind === "invention").indexOf(record);
    return idx === 0 ? "discovery/latest" : `discovery/math-${idx - 1}`;
  }

  if (record.kind === "war") {
    const idx = chronicle.records.filter((r) => r.kind === "war").indexOf(record);
    return idx === 3 ? "conflict/border" : `event/war-${idx}`;
  }

  if (record.kind === "religion" && record.era === "religions") {
    if (record.title === "Dominant Faith") return "religion/primary";
    const idx = chronicle.records
      .filter((r) => r.kind === "religion" && r.title.startsWith("The Order"))
      .indexOf(record);
    return `religion/cult-${idx}`;
  }

  return `hist-entity/${record.id.replace(/\//g, "-")}`;
}

function ancestryAttributes(
  record: HistoricalRecord,
  _chronicle: CivilizationChronicle
): Record<string, string> {
  return {};
}

function mergeAncestry(entity: Entity, record: HistoricalRecord, chronicle: CivilizationChronicle): void {
  const extra = ancestryAttributes(record, chronicle);
  entity.summary = `${entity.summary} ${record.summary}`.slice(0, 400);
  entity.attributes = { ...entity.attributes, ...extra };
}

function materializeScars(
  chronicle: CivilizationChronicle,
  entities: Record<string, Entity>,
  recordToEntity: Map<string, string>
): void {
  chronicle.scars.forEach((scar, i) => {
    const parentEntity = recordToEntity.get(scar.fromRecordId);
    const id = scarEntityId(scar, i);
    entities[id] = {
      id,
      type: scarTypeToEntity(scar),
      title: scar.title,
      summary: scar.summary,
      attributes: {
        scar: scar.type,
        year: String(scar.year),
        scarOf: parentEntity ?? scar.fromRecordId,
      },
      related: [],
    };
    if (parentEntity && entities[parentEntity]) {
      linkEntities(
        { rootId: "world", entities } as EntityGraph,
        parentEntity,
        id,
        "left scar",
        "remembers"
      );
    }
  });

  if (!entities["place/station-0"]) {
    entities["place/station-0"] = {
      id: "place/station-0",
      type: "place",
      title: "Kestrel Station",
      summary: chronicle.scars.find((s) => s.type === "ancient_satellite")?.summary ?? "Ancient orbital ruin.",
      attributes: { status: "Abandoned" },
      related: [],
    };
  }
}

function scarEntityId(scar: Scar, i: number): string {
  const map: Partial<Record<Scar["type"], string>> = {
    ruin: `place/ruin-${i}`,
    dead_language: `discovery/language-${i}`,
    extinct_species: `discovery/species-${i}`,
    old_border: `district/old-border-${i}`,
    forgotten_god: `religion/forgotten-${i}`,
    abandoned_factory: `building/factory-ruin-${i}`,
    ancient_satellite: "place/station-0",
    lost_alphabet: `discovery/alphabet-${i}`,
    holiday: `event/holiday-${i}`,
  };
  return map[scar.type] ?? `scar/${i}`;
}

function scarTypeToEntity(scar: Scar): EntityType {
  const map: Partial<Record<Scar["type"], EntityType>> = {
    ruin: "place",
    dead_language: "discovery",
    extinct_species: "discovery",
    old_border: "district",
    forgotten_god: "religion",
    abandoned_factory: "building",
    ancient_satellite: "place",
    lost_alphabet: "discovery",
    holiday: "event",
  };
  return map[scar.type] ?? "event";
}

function materializeModernExtras(
  world: WorldPreview,
  entities: Record<string, Entity>,
  chronicle: CivilizationChronicle
): void {
  world.headlines.forEach((h, i) => {
    const scandalId = `scandal/${i}`;
    if (!entities[scandalId]) {
      entities[scandalId] = {
        id: scandalId,
        type: "scandal",
        title: `Fallout: ${h.title}`,
        summary: h.summary.slice(0, 160),
        attributes: { year: String(chronicle.presentYear) },
        related: [],
      };
    }
    if (entities[`news/${i}`]) {
      linkEntities(
        { rootId: "world", entities } as EntityGraph,
        `news/${i}`,
        scandalId,
        "sparked",
        "stemmed from"
      );
    }
  });

  world.timeline.forEach((t, i) => {
    const id = `event/${i}`;
    if (!entities[id]) {
      entities[id] = {
        id,
        type: "event",
        title: t.year,
        summary: t.event,
        attributes: { era: t.year },
        related: [],
      };
    }
  });

  world.books.forEach((b, i) => {
    entities[`book/${i}`] = {
      id: `book/${i}`,
      type: "book",
      title: b.title,
      summary: b.synopsis,
      attributes: { author: b.author },
      related: [],
    };
  });

  world.movies.forEach((m, i) => {
    entities[`movie/${i}`] = {
      id: `movie/${i}`,
      type: "movie",
      title: m.title,
      summary: m.synopsis,
      attributes: { format: m.format },
      related: [],
    };
  });

  world.memes.forEach((m, i) => {
    entities[`meme/${i}`] = {
      id: `meme/${i}`,
      type: "meme",
      title: m.title,
      summary: m.description,
      attributes: {},
      related: [],
    };
  });

  entities["election/national"] = {
    id: "election/national",
    type: "election",
    title: `National Election ${world.year}`,
    summary: world.government.slice(0, 160),
    attributes: { year: String(world.year) },
    related: [],
  };

  entities["sport/season"] = {
    id: "sport/season",
    type: "sport",
    title: "National Championship Season",
    summary: world.culture.slice(0, 140),
    attributes: {},
    related: [],
  };
}

function linkAncestry(
  chronicle: CivilizationChronicle,
  entities: Record<string, Entity>,
  recordToEntity: Map<string, string>
): void {
  const graph = { rootId: "world", entities } as EntityGraph;

  for (const record of chronicle.records) {
    const childId = recordToEntity.get(record.id);
    if (!childId || !entities[childId]) continue;

    for (const parentRecordId of record.parents) {
      const parentId = recordToEntity.get(parentRecordId);
      if (!parentId || !entities[parentId] || parentId === childId) continue;
      linkEntities(graph, parentId, childId, "ancestor of", "descended from");
    }
  }

  linkEntities(graph, "world", "country/primary", "contains", "within");

  const cities = ["city/capital", "city/industrial", "city/cultural", "city/tech", "city/coastal"];
  cities.forEach((cid) => {
    if (entities[cid]) linkEntities(graph, "country/primary", cid, "includes", "in");
  });
}

function weavePresent(entities: Record<string, Entity>): void {
  const graph = { rootId: "world", entities } as EntityGraph;
  const all = Object.values(entities).filter((e) => e.id !== "world");

  for (const entity of all) {
    if (entity.related.length >= 4) continue;
    const pool = all.filter((e) => e.id !== entity.id);
    for (let i = 0; i < 3 && entity.related.length < 6; i++) {
      const other = pool[(hash(entity.id) + i) % pool.length];
      if (entity.related.some((r) => r.id === other.id)) continue;
      linkEntities(graph, entity.id, other.id, "entangled with", "entangled with");
    }
  }

  for (const entity of all) {
    if (entity.related.length === 0) {
      linkEntities(graph, "world", entity.id, "includes", "part of");
    }
  }
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
