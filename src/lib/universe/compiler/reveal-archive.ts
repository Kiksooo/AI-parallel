import type { Entity, EntityGraph } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationChronicle, HistoricalRecord, RecordKind, Scar } from "@/lib/universe/history/types";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import {
  buildCulturalContext,
  hashStr,
  imagePromptFromContext,
} from "@/lib/universe/artifacts/context";
import {
  fieldsToLines,
  linesToFields,
  linkablePhrases,
  type ObjectFields,
} from "@/lib/universe/artifacts/fields";
import { renderArtifactImage } from "@/lib/universe/artifacts/render-image";
import type {
  ArtifactArchive,
  ArtifactMedium,
  CompiledArtifact,
} from "@/lib/universe/artifacts/types";
import { MEDIUM_KIND, VISUAL_MEDIA } from "@/lib/universe/artifacts/types";
import type { PreservationProfile } from "@/lib/universe/preservation";
import {
  DOMAIN_MEDIA,
  PreservationEngine,
  weightForMedium,
} from "@/lib/universe/preservation";
import type { CulturalMaterialLanguage } from "@/lib/universe/visual-language";
import type { UniverseLayers } from "./layers";
import { worldKey } from "@/lib/universe/living/persist";

const KIND_DOMAIN: Partial<
  Record<RecordKind, keyof PreservationProfile["weights"]>
> = {
  war: "law",
  law: "science",
  language: "gossip",
  religion: "faith",
  culture: "song",
  meme: "gossip",
  species: "science",
  plant: "science",
  resource: "commerce",
  city: "map",
  settlement: "map",
  kingdom: "law",
  empire: "propaganda",
  collapse: "obituary",
  person: "identity",
  news: "gossip",
  company: "commerce",
  trade_route: "shipping",
  invention: "science",
  ocean: "map",
  climate: "weather",
  continent: "map",
  planet: "astronomy",
  physics: "astronomy",
};

interface RevealInput {
  world: WorldPreview;
  graph: EntityGraph;
  chronicle: CivilizationChronicle;
  layers: UniverseLayers;
  memory: CivilizationMemory;
  preservation: PreservationProfile;
  material: CulturalMaterialLanguage;
}

/**
 * The archive is not generated.
 * It is what survived from reality the civilization bothered to preserve.
 */
export function revealArchive(input: RevealInput): ArtifactArchive {
  const { world, graph, chronicle, preservation, material, memory } = input;
  const artifacts: Record<string, CompiledArtifact> = {};
  const byEntity: Record<string, string[]> = {};
  let tick = 0;
  const seed = hashStr(`${worldKey(world)}|reveal`);

  const push = (art: CompiledArtifact) => {
    if (artifacts[art.id]) return;
    artifacts[art.id] = art;
    if (!byEntity[art.anchorEntityId]) byEntity[art.anchorEntityId] = [];
    byEntity[art.anchorEntityId].push(art.id);
  };

  for (const record of chronicle.records) {
    const medium = mediumForRecord(record, preservation);
    if (!medium) continue;
    const anchorId = record.entityId ?? record.id;
    push(
      revealFromRecord(
        record,
        medium,
        anchorId,
        world,
        graph,
        memory,
        tick++,
        seed,
        material
      )
    );
  }

  for (const scar of chronicle.scars) {
    const medium = mediumForForgotten(scar, preservation);
    if (!medium) continue;
    push(
      revealFromScar(scar, medium, world, graph, tick++, seed, material)
    );
  }

  for (const entity of Object.values(graph.entities)) {
    if (entity.id === "world") continue;
    const existing = byEntity[entity.id]?.length ?? 0;
    if (existing > 0) continue;

    const media = PreservationEngine.mediaForEntity(entity, preservation);
    for (const medium of media.slice(0, 1)) {
      if (weightForMedium(medium, preservation) < 0.15) continue;
      push(
        revealFromEntity(
          entity,
          medium,
          world,
          graph,
          memory,
          tick++,
          seed,
          material
        )
      );
    }
  }

  const list = Object.values(artifacts);
  weaveArtifactRefs(list);
  weaveEvidenceChains(list, preservation);
  weaveLeaks(list, graph);

  return {
    worldKey: worldKey(world),
    artifacts,
    byEntity,
    traces: list.sort((a, b) => a.sinceTick - b.sinceTick),
    entityCount: Object.keys(graph.entities).length,
  };
}

function mediumForRecord(
  record: HistoricalRecord,
  preservation: PreservationProfile
): ArtifactMedium | null {
  const domain = KIND_DOMAIN[record.kind];
  if (domain && preservation.weights[domain] < 0.12) return null;

  if (domain && preservation.weights[domain] >= 0.12) {
    const media = DOMAIN_MEDIA[domain];
    const idx = hashStr(record.id) % media.length;
    return media[idx];
  }

  const fallback = PreservationEngine.mediaForEntity(
    {
      id: record.entityId ?? record.id,
      type: "event",
      title: record.title,
      summary: record.summary,
      attributes: { year: String(record.year) },
      related: [],
    },
    preservation
  );
  return fallback[0] ?? null;
}

function mediumForForgotten(
  scar: Scar,
  preservation: PreservationProfile
): ArtifactMedium | null {
  const domains = ["obituary", "dream", "inventory", "map"] as const;
  for (const d of domains) {
    if (preservation.weights[d] >= 0.2) {
      return DOMAIN_MEDIA[d][hashStr(scar.id) % DOMAIN_MEDIA[d].length];
    }
  }
  return preservation.weights.obituary >= 0.1 ? "gravestone" : null;
}

function recordFields(
  record: HistoricalRecord,
  medium: ArtifactMedium
): ObjectFields {
  const vals = [
    record.title,
    String(record.year),
    record.summary.slice(0, 56),
  ].filter(Boolean);
  return linesToFields(medium, vals);
}

function entityFields(entity: Entity, medium: ArtifactMedium): ObjectFields {
  const vals = [
    entity.title,
    entity.attributes.year,
    ...Object.values(entity.attributes).slice(0, 2),
  ].filter((v) => v && v.length > 1);
  return linesToFields(medium, vals);
}

function scarFields(scar: Scar, medium: ArtifactMedium): ObjectFields {
  return linesToFields(medium, [
    scar.title,
    String(scar.year),
    scar.summary.slice(0, 52),
  ]);
}

function revealFromRecord(
  record: HistoricalRecord,
  medium: ArtifactMedium,
  anchorId: string,
  world: WorldPreview,
  graph: EntityGraph,
  memory: CivilizationMemory,
  tick: number,
  seed: number,
  material: CulturalMaterialLanguage
): CompiledArtifact {
  const anchor =
    graph.entities[anchorId] ??
    ({
      id: anchorId,
      type: "event",
      title: record.title,
      summary: record.summary,
      attributes: { year: String(record.year) },
      related: [],
    } as Entity);

  const fields = recordFields(record, medium);
  const lines = fieldsToLines(fields);
  const ctx = buildCulturalContext(world, graph, memory, anchor, tick, seed);

  return compileArtifact(
    `survives/${record.id}`,
    medium,
    fields,
    lines,
    anchorId,
    [anchorId, ...record.parents],
    tick,
    ctx,
    material
  );
}

function revealFromScar(
  scar: Scar,
  medium: ArtifactMedium,
  world: WorldPreview,
  graph: EntityGraph,
  tick: number,
  seed: number,
  material: CulturalMaterialLanguage
): CompiledArtifact {
  const anchor =
    graph.entities[scar.fromRecordId] ??
    ({
      id: scar.fromRecordId,
      type: "place",
      title: scar.title,
      summary: scar.summary,
      attributes: { year: String(scar.year) },
      related: [],
    } as Entity);

  const fields = scarFields(scar, medium);
  const lines = fieldsToLines(fields);
  const ctx = buildCulturalContext(
    world,
    graph,
    { geological: [], biological: [], cultural: [], political: [], entityRoots: {} },
    anchor,
    tick,
    seed
  );

  return compileArtifact(
    `forgotten/${scar.id}`,
    medium,
    fields,
    lines,
    anchor.id,
    [scar.fromRecordId],
    tick,
    ctx,
    material
  );
}

function revealFromEntity(
  entity: Entity,
  medium: ArtifactMedium,
  world: WorldPreview,
  graph: EntityGraph,
  memory: CivilizationMemory,
  tick: number,
  seed: number,
  material: CulturalMaterialLanguage
): CompiledArtifact {
  const fields = entityFields(entity, medium);
  const lines = fieldsToLines(fields);
  const ctx = buildCulturalContext(world, graph, memory, entity, tick, seed);

  return compileArtifact(
    `survives/${entity.id}/${medium}`,
    medium,
    fields,
    lines,
    entity.id,
    [entity.id, ...entity.related.map((r) => r.id)],
    tick,
    ctx,
    material
  );
}

function compileArtifact(
  id: string,
  medium: ArtifactMedium,
  fields: ObjectFields,
  lines: string[],
  anchorEntityId: string,
  entityRefs: string[],
  tick: number,
  ctx: ReturnType<typeof buildCulturalContext>,
  material: CulturalMaterialLanguage
): CompiledArtifact {
  const kind = MEDIUM_KIND[medium];
  const image = VISUAL_MEDIA.has(medium)
    ? renderArtifactImage(medium, ctx, id, material)
    : undefined;

  return {
    id,
    medium,
    kind,
    fields,
    lines,
    image,
    imagePrompt: image ? imagePromptFromContext(ctx, medium) : undefined,
    anchorEntityId,
    entityRefs: [...new Set(entityRefs)],
    artifactRefs: [],
    leaks: [],
    sinceTick: tick,
  };
}

function weaveArtifactRefs(artifacts: CompiledArtifact[]): void {
  const byEntity = new Map<string, CompiledArtifact[]>();
  for (const art of artifacts) {
    for (const ref of art.entityRefs) {
      if (!byEntity.has(ref)) byEntity.set(ref, []);
      byEntity.get(ref)!.push(art);
    }
  }
  for (const art of artifacts) {
    const linked = new Set<string>();
    for (const ref of art.entityRefs) {
      for (const other of byEntity.get(ref) ?? []) {
        if (other.id !== art.id) linked.add(other.id);
      }
    }
    art.artifactRefs = [...linked].slice(0, 10);
  }
}

function weaveEvidenceChains(
  artifacts: CompiledArtifact[],
  preservation: PreservationProfile
): void {
  const domains = preservation.dominant;
  const link = (a: CompiledArtifact, b: CompiledArtifact) => {
    if (!a.artifactRefs.includes(b.id)) a.artifactRefs.push(b.id);
    if (!b.artifactRefs.includes(a.id) && b.artifactRefs.length < 12) {
      b.artifactRefs.push(a.id);
    }
  };

  for (let i = 0; i < domains.length; i++) {
    const fromMedia = DOMAIN_MEDIA[domains[i]];
    const toMedia = DOMAIN_MEDIA[domains[(i + 1) % domains.length]];
    for (const art of artifacts) {
      if (!fromMedia.includes(art.medium)) continue;
      const peers = artifacts.filter(
        (o) =>
          o.id !== art.id &&
          toMedia.includes(o.medium) &&
          weightForMedium(o.medium, preservation) >= 0.2 &&
          o.entityRefs.some((e) => art.entityRefs.includes(e))
      );
      for (const peer of peers.slice(0, 2)) link(art, peer);
    }
  }
}

function weaveLeaks(artifacts: CompiledArtifact[], graph: EntityGraph): void {
  for (const art of artifacts) {
    const entity = graph.entities[art.anchorEntityId];
    const leakIds = new Set<string>(art.entityRefs);
    if (entity) {
      for (const rel of entity.related) leakIds.add(rel.id);
    }
    const tokens = linkablePhrases(art.fields).join(" ").toLowerCase().split(/\s+/);
    for (const other of artifacts) {
      if (other.id === art.id) continue;
      const otherText = linkablePhrases(other.fields).join(" ").toLowerCase();
      for (const tok of tokens) {
        if (tok.length > 4 && otherText.includes(tok)) {
          leakIds.add(other.anchorEntityId);
          break;
        }
      }
    }
    art.leaks = [...leakIds]
      .map((id) => graph.entities[id]?.title ?? id)
      .filter(Boolean)
      .slice(0, 6);
  }
}
