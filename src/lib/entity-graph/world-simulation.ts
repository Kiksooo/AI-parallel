import type { WorldPreview } from "@/types/world";
import { buildUniverse } from "@/lib/universe/pipeline";
import { buildTodayFeed } from "./build-today-feed";
import type { TodayFeed } from "./build-today-feed";
import type { EntityGraph } from "./types";
import type { MysteryVault } from "@/lib/universe/mystery/types";
import {
  ensureConnections,
  expandFromEntity,
} from "./expand-universe";
import { buildWanderSurface, type WanderSurface } from "./wander-surface";

export class WorldSimulation {
  readonly world: WorldPreview;
  graph: EntityGraph;
  readonly mystery: MysteryVault;
  pulse = 0;
  visited = new Set<string>();

  constructor(world: WorldPreview) {
    this.world = world;
    const built = buildUniverse(world);
    this.graph = built.graph;
    this.mystery = built.mystery;
  }

  advance(entityId: string): void {
    this.visited.add(entityId);
    this.pulse += 1;
    expandFromEntity(this.graph, this.world, entityId, this.pulse);
    ensureConnections(this.graph, entityId, this.pulse);
  }

  getFeed(): TodayFeed {
    return buildTodayFeed(this.world, this.graph, this.pulse);
  }

  getWanderSurface(entityId: string): WanderSurface {
    return buildWanderSurface(this.graph, entityId, this.pulse);
  }

  get entityCount(): number {
    return Object.keys(this.graph.entities).length;
  }
}
