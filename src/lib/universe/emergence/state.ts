export type EntityFate = "dead" | "dissolved" | "moved" | "renamed";

export interface ArtifactRevision {
  tick: number;
  linePatches?: Record<number, string>;
  appendedLines?: string[];
}

export interface EntityDrift {
  tick: number;
  formerTitle?: string;
  title?: string;
  attributes?: Record<string, string>;
  fate?: EntityFate;
}

export interface EmergenceState {
  worldKey: string;
  revisionSeq: number;
  revisions: Record<string, ArtifactRevision>;
  entityDrift: Record<string, EntityDrift>;
}

export const EMERGENCE_STORAGE_KEY = "universe-emergence";

export function freshEmergence(worldKey: string): EmergenceState {
  return {
    worldKey,
    revisionSeq: 0,
    revisions: {},
    entityDrift: {},
  };
}

export function loadEmergence(worldKey: string): EmergenceState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(EMERGENCE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EmergenceState;
    if (parsed.worldKey !== worldKey) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveEmergence(state: EmergenceState): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(EMERGENCE_STORAGE_KEY, JSON.stringify(state));
}

export function clearEmergenceState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(EMERGENCE_STORAGE_KEY);
}
