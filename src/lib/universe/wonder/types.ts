export interface WonderState {
  worldKey: string;
  visits: number;
  lastThreadId: string | null;
}

export const WONDER_KEY = "universe-wonder";

export function emptyWonder(worldKey: string): WonderState {
  return { worldKey, visits: 0, lastThreadId: null };
}
