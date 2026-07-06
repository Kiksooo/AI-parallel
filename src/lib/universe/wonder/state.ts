import type { WonderState } from "./types";
import { WONDER_KEY, emptyWonder } from "./types";

export function loadWonder(worldKey: string): WonderState {
  if (typeof window === "undefined") return emptyWonder(worldKey);
  try {
    const raw = sessionStorage.getItem(WONDER_KEY);
    if (!raw) return emptyWonder(worldKey);
    const parsed = JSON.parse(raw) as WonderState;
    if (parsed.worldKey !== worldKey) return emptyWonder(worldKey);
    return { ...emptyWonder(worldKey), ...parsed };
  } catch {
    return emptyWonder(worldKey);
  }
}

export function saveWonder(state: WonderState): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(WONDER_KEY, JSON.stringify(state));
}

export function clearWonder(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(WONDER_KEY);
}

export function visit(state: WonderState, threadId: string | null): WonderState {
  return {
    ...state,
    visits: state.visits + 1,
    lastThreadId: threadId,
  };
}
