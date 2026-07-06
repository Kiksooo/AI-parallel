export type LifeStatus = "rising" | "active" | "declining" | "dormant" | "ended";

export type ConsequenceKind =
  | "awoke"
  | "died"
  | "rose"
  | "decided"
  | "launched"
  | "collapsed"
  | "escalated"
  | "ceased"
  | "split"
  | "merged"
  | "spread"
  | "faded"
  | "wrote"
  | "banned"
  | "expanded"
  | "buried"
  | "replaced"
  | "rumor"
  | "elected"
  | "protest"
  | "broadcast";

export interface EntityLife {
  entityId: string;
  vitality: number;
  age: number;
  status: LifeStatus;
  tension: number;
}

export interface WorldEvent {
  id: string;
  tick: number;
  at: number;
  kind: ConsequenceKind;
  subjectId: string;
  objectId?: string;
  line: string;
  seen: boolean;
}

export interface LivingState {
  worldKey: string;
  simTick: number;
  lastTickAt: number;
  lives: Record<string, EntityLife>;
  events: WorldEvent[];
  focusId: string | null;
  stumbled: string[];
}

export const LIVING_STORAGE_KEY = "parallel-earth-living";
export const MS_PER_TICK = 12_000;
export const MAX_CATCHUP_TICKS = 120;
export const MAX_EVENTS = 200;
