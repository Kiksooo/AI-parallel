import { PRESENCE_WITNESS_KEY } from "./types";

export function loadWitnessed(worldKey: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = sessionStorage.getItem(PRESENCE_WITNESS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as { worldKey: string; ids: string[] };
    if (parsed.worldKey !== worldKey) return new Set();
    return new Set(parsed.ids);
  } catch {
    return new Set();
  }
}

export function saveWitnessed(worldKey: string, ids: Set<string>): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(
    PRESENCE_WITNESS_KEY,
    JSON.stringify({ worldKey, ids: [...ids] })
  );
}

export function clearWitnessed(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(PRESENCE_WITNESS_KEY);
}

export function witnessArtifact(worldKey: string, artifactId: string): void {
  const witnessed = loadWitnessed(worldKey);
  witnessed.add(artifactId);
  saveWitnessed(worldKey, witnessed);
}
