/**
 * Internal only. Never exposed to the explorer.
 */

export type UncertaintyKind =
  | "forgotten_place"
  | "contradiction"
  | "impossible_artifact"
  | "missing_century"
  | "disputed_event"
  | "untranslatable"
  | "unknown_builder"
  | "lost_meaning"
  | "map_drift"
  | "maybe_fictional"
  | "unfinished"
  | "urban_myth"
  | "conspiracy"
  | "anomaly"
  | "broadcast"
  | "abandoned_lab"
  | "illegal_faith"
  | "forbidden_text"
  | "disappearance"
  | "vanished_city"
  | "misremembered";

export interface MysteryBinding {
  entityId: string;
  kind: UncertaintyKind;
  questions: string[];
  contradictions: string[];
  tornPages: string[];
}

export interface MysteryVault {
  bindings: Map<string, MysteryBinding>;
  ambient: string[];
  seed: number;
}
