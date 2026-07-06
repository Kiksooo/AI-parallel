import type { EvidenceKind } from "@/lib/universe/evidence/types";

export interface SeamGhost {
  id: string;
  kind: EvidenceKind;
  lines: string[];
}

/** A quiet contradiction baked into the world — not an event. */
export interface Seam {
  id: string;
  ghost: SeamGhost;
  anchorIds: string[];
}

export const SEAM_STATE_KEY = "universe-seam-state";

export interface SeamState {
  worldKey: string;
  shown: string[];
  observations: number;
  lastAt: number;
}

export function emptySeamState(worldKey: string): SeamState {
  return { worldKey, shown: [], observations: 0, lastAt: 0 };
}

export function loadSeamState(worldKey: string): SeamState {
  if (typeof window === "undefined") return emptySeamState(worldKey);
  try {
    const raw = sessionStorage.getItem(SEAM_STATE_KEY);
    if (!raw) return emptySeamState(worldKey);
    const parsed = JSON.parse(raw) as SeamState;
    if (parsed.worldKey !== worldKey) return emptySeamState(worldKey);
    return { ...emptySeamState(worldKey), ...parsed };
  } catch {
    return emptySeamState(worldKey);
  }
}

export function saveSeamState(state: SeamState): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SEAM_STATE_KEY, JSON.stringify(state));
}

export function clearSeamState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SEAM_STATE_KEY);
}

const MIN_OBSERVATIONS = 4;
const MIN_MS = 150_000;

export function tickSeamState(state: SeamState): SeamState {
  return { ...state, observations: state.observations + 1 };
}

export function maySurfaceSeam(state: SeamState): boolean {
  const elapsed = Date.now() - state.lastAt;
  return (
    state.observations >= MIN_OBSERVATIONS &&
    (state.lastAt === 0 || elapsed >= MIN_MS)
  );
}

export function pickSeam(
  seams: Seam[],
  focusId: string | null,
  shown: Set<string>
): Seam | null {
  const pool = seams.filter(
    (s) => !shown.has(s.id) && (!focusId || s.anchorIds.includes(focusId))
  );
  if (!pool.length) {
    const rest = seams.filter((s) => !shown.has(s.id));
    return rest[0] ?? null;
  }
  return pool[0];
}
