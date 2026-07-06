import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import type {
  CivilizationChronicle,
  HistoricalRecord,
  Scar,
} from "@/lib/universe/history/types";
import { materializeGraph } from "@/lib/universe/history/materialize";
import type { WorldField, SystemSymptom } from "./types";

export interface ProjectedUniverse {
  field: WorldField;
  chronicle: CivilizationChronicle;
  graph: EntityGraph;
}

/**
 * Chronicle and graph are symptoms — projections of the living field.
 */
export function projectUniverse(world: WorldPreview, field: WorldField): ProjectedUniverse {
  const { records, scars } = projectSymptoms(field.symptoms);

  const ledger = new Map<string, HistoricalRecord>();
  for (const r of records) ledger.set(r.id, r);

  const chronicle: CivilizationChronicle = {
    seed: field.seed,
    presentYear: world.year,
    records,
    scars,
    ledger,
  };

  const graph = materializeGraph(world, chronicle);
  applyEntityHints(chronicle, field.symptoms, graph);

  return { field, chronicle, graph };
}

function projectSymptoms(symptoms: SystemSymptom[]): {
  records: HistoricalRecord[];
  scars: Scar[];
} {
  const idMap = new Map<string, string>();
  const visible = symptoms.filter((s) => !s.forgotten && s.discoverable !== false);

  const records: HistoricalRecord[] = visible.map((s, i) => {
    const id = `hist/${s.era}/${i}`;
    idMap.set(s.id, id);
    return {
      id,
      era: s.era,
      year: s.year,
      kind: s.recordKind,
      title: s.title,
      summary: s.summary,
      parents: [],
    };
  });

  for (let i = 0; i < visible.length; i++) {
    records[i].parents = visible[i].parents
      .map((pid) => idMap.get(pid))
      .filter((p): p is string => Boolean(p));
  }

  const scars: Scar[] = symptoms
    .filter((s) => s.forgotten)
    .map((s, i) => ({
      id: `scar/${i}`,
      type: "ruin" as const,
      title: s.title,
      summary: s.summary,
      fromRecordId:
        s.parents.map((pid) => idMap.get(pid)).find(Boolean) ??
        records[0]?.id ??
        "hist/seed/0",
      year: s.year,
    }));

  return { records, scars };
}

function applyEntityHints(
  chronicle: CivilizationChronicle,
  symptoms: SystemSymptom[],
  graph: EntityGraph
): void {
  const visible = symptoms.filter((s) => !s.forgotten && s.discoverable !== false);
  for (let i = 0; i < visible.length; i++) {
    const s = visible[i];
    const record = chronicle.records[i];
    if (!record || !s.entityHint) continue;
    record.entityId = s.entityHint;
    if (!graph.entities[s.entityHint]) continue;
    graph.entities[s.entityHint].title = s.title;
    graph.entities[s.entityHint].summary = s.summary;
  }
}
