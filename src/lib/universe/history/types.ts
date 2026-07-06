export type Era =
  | "seed"
  | "physics"
  | "planet"
  | "continents"
  | "oceans"
  | "climate"
  | "resources"
  | "plants"
  | "species"
  | "settlements"
  | "languages"
  | "kingdoms"
  | "religions"
  | "cultures"
  | "wars"
  | "trade"
  | "technology"
  | "empires"
  | "collapse"
  | "companies"
  | "internet"
  | "memes"
  | "politics"
  | "modern"
  | "news";

export type RecordKind =
  | "physics"
  | "planet"
  | "continent"
  | "ocean"
  | "climate"
  | "resource"
  | "plant"
  | "species"
  | "settlement"
  | "language"
  | "kingdom"
  | "religion"
  | "culture"
  | "person"
  | "war"
  | "trade_route"
  | "invention"
  | "empire"
  | "collapse"
  | "scar"
  | "city"
  | "company"
  | "network"
  | "meme"
  | "law"
  | "news"
  | "system";

export interface Scar {
  id: string;
  type:
    | "ruin"
    | "dead_language"
    | "extinct_species"
    | "old_border"
    | "forgotten_god"
    | "abandoned_factory"
    | "ancient_satellite"
    | "lost_alphabet"
    | "holiday";
  title: string;
  summary: string;
  fromRecordId: string;
  year: number;
}

export interface HistoricalRecord {
  id: string;
  era: Era;
  year: number;
  kind: RecordKind;
  title: string;
  summary: string;
  parents: string[];
  entityId?: string;
}

export interface CivilizationChronicle {
  seed: number;
  presentYear: number;
  records: HistoricalRecord[];
  scars: Scar[];
  ledger: Map<string, HistoricalRecord>;
}

export interface SimulatedUniverse {
  field: import("@/lib/universe/systems").WorldField;
  graph: import("@/lib/entity-graph/types").EntityGraph;
  chronicle: CivilizationChronicle;
  lineage: import("./lineage").LineageStore;
}
