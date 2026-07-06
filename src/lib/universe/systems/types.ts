import type { WorldPreview } from "@/types/world";
import type { Era, RecordKind } from "@/lib/universe/history/types";

/**
 * plate tectonics → rivers → fertile land → food surplus → population →
 * cities → trade → wealth inequality → states → bureaucracy → writing →
 * archives → what survives → what we discover
 */
export const SYSTEM_CHAIN = [
  "tectonics",
  "rivers",
  "fertility",
  "surplus",
  "population",
  "cities",
  "trade",
  "inequality",
  "states",
  "bureaucracy",
  "writing",
  "archives",
  "survival",
  "discovery",
] as const;

export type SystemKind = (typeof SYSTEM_CHAIN)[number];

export function nextInChain(kind: SystemKind): SystemKind | null {
  const i = SYSTEM_CHAIN.indexOf(kind);
  return i >= 0 && i < SYSTEM_CHAIN.length - 1 ? SYSTEM_CHAIN[i + 1] : null;
}

export type SignalKind =
  | "strain"
  | "uplift"
  | "flow"
  | "moisture"
  | "fertility"
  | "food"
  | "density"
  | "urban"
  | "exchange"
  | "gradient"
  | "concentration"
  | "authority"
  | "administration"
  | "inscription"
  | "preservation"
  | "retention"
  | "forgetting"
  | "revelation";

export interface SystemSymptom {
  id: string;
  systemId: string;
  kind: SystemKind;
  era: Era;
  recordKind: RecordKind;
  year: number;
  title: string;
  summary: string;
  parents: string[];
  entityHint?: string;
  forgotten?: boolean;
  discoverable?: boolean;
}

export interface SystemInstance {
  id: string;
  kind: SystemKind;
  bornYear: number;
  vitality: number;
  state: Record<string, number>;
  parents: string[];
  children: string[];
  symptomIds: string[];
  dormant: boolean;
}

export interface WorldField {
  world: WorldPreview;
  seed: number;
  year: number;
  tick: number;
  genesisComplete: boolean;
  discoveryOpen: boolean;
  systems: Record<string, SystemInstance>;
  order: string[];
  signals: Partial<Record<SignalKind, number>>;
  symptoms: SystemSymptom[];
  ledger: Record<string, SystemSymptom>;
  rng: number;
}

export type SystemStep = (
  field: WorldField,
  system: SystemInstance,
  rng: () => number
) => void;

export interface SpawnRequest {
  kind: SystemKind;
  parents: string[];
  state?: Record<string, number>;
  bornYear?: number;
}
