import type { WorldPreview } from "@/types/world";
import type { LivingState } from "./types";
import { LIVING_STORAGE_KEY } from "./types";

export function worldKey(world: WorldPreview): string {
  let h = world.year | 0;
  const s = `${world.premise}|${world.title}`;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return String(Math.abs(h));
}

export function loadLivingState(key: string): LivingState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(LIVING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LivingState;
    if (parsed.worldKey !== key) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLivingState(state: LivingState): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(LIVING_STORAGE_KEY, JSON.stringify(state));
}

export function clearLivingState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(LIVING_STORAGE_KEY);
}
