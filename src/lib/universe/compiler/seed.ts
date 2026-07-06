import type { WorldPreview } from "@/types/world";
import { seedFromWorld } from "@/lib/universe/history/context";

export interface WorldSeed {
  premise: string;
  title: string;
  year: number;
  hash: number;
}

export function seedFromWorldPreview(world: WorldPreview): WorldSeed {
  return {
    premise: world.premise,
    title: world.title,
    year: world.year,
    hash: seedFromWorld(world),
  };
}
