import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { WorldSimulation } from "@/lib/entity-graph/world-simulation";
import { buildMemory, layersBeneath, type CivilizationMemory } from "./memory";
import { processTick } from "./process-tick";
import type { CivilizationRuntime, SurfaceSymptom } from "./types";
import {
  CIV_STORAGE_KEY,
  MAX_CATCHUP,
  MAX_SYMPTOMS,
  MS_PER_TICK,
  freshProcesses,
} from "./types";
import { compilePresence, type WorldPresence } from "@/lib/universe/emergence";
import { observePresence } from "@/lib/universe/wonder/observe";
import { simulateCivilization } from "@/lib/universe/history/simulate";
import type { MysteryVault } from "@/lib/universe/mystery/types";
import { weaveMysteries } from "@/lib/universe/mystery/weave";
import { worldKey } from "@/lib/universe/living/persist";

export class CivilizationEngine {
  readonly world: WorldPreview;
  readonly sim: WorldSimulation;
  readonly memory: CivilizationMemory;
  readonly mystery: MysteryVault;
  readonly presence: WorldPresence;
  runtime: CivilizationRuntime;
  private rng: number;
  private tokenMap = new Map<string, string>();
  private tokenCounter = 0;

  constructor(world: WorldPreview) {
    this.world = world;
    const key = worldKey(world);
    const { graph, chronicle } = simulateCivilization(world);
    this.mystery = weaveMysteries(graph, world, chronicle.seed);

    this.sim = new WorldSimulation(world);
    this.sim.graph = graph;
    this.memory = buildMemory(chronicle);
    this.presence = compilePresence(world, graph, this.memory);

    const saved = loadRuntime(key);
    this.rng = saved?.simTick ?? chronicle.seed;

    this.runtime = saved ?? {
      worldKey: key,
      simTick: 0,
      lastTickAt: Date.now(),
      processes: freshProcesses(),
      symptoms: [],
      focusId: null,
      stumbled: [],
    };

    if (!saved) {
      for (let i = 0; i < 6; i++) this.tick(true);
    }
  }

  get graph(): EntityGraph {
    return this.sim.graph;
  }

  catchUp(): void {
    const elapsed = Date.now() - this.runtime.lastTickAt;
    const ticks = Math.min(Math.floor(elapsed / MS_PER_TICK), MAX_CATCHUP);
    for (let i = 0; i < ticks; i++) this.tick(true);
    this.persist();
  }

  tick(silent = false): SurfaceSymptom[] {
    this.runtime.simTick += 1;
    this.runtime.lastTickAt = Date.now();

    const batch = processTick(
      this.runtime.simTick,
      this.runtime.processes,
      this.memory,
      this.graph,
      () => this.privateRand()
    );

    this.runtime.symptoms.push(...batch);
    this.runtime.symptoms = this.runtime.symptoms.slice(-MAX_SYMPTOMS);

    if (!silent) this.persist();
    return batch;
  }

  arrive(): void {
    this.catchUp();
    if (!this.runtime.focusId) {
      const news = Object.values(this.graph.entities).find((e) => e.type === "news");
      this.runtime.focusId = news?.id ?? null;
    }
  }

  focus(entityId: string): void {
    this.runtime.focusId = entityId;
    if (!this.runtime.stumbled.includes(entityId)) {
      this.runtime.stumbled.push(entityId);
    }
    this.sim.advance(entityId);
    this.persist();
  }

  issueToken(entityId: string): string {
    const token = `t${this.tokenCounter++}`;
    this.tokenMap.set(token, entityId);
    return token;
  }

  resolveToken(token: string): string | null {
    return this.tokenMap.get(token) ?? null;
  }

  observe() {
    return observePresence(this);
  }

  layersFor(entityId: string): string[] {
    return layersBeneath(entityId, this.memory);
  }

  persist(): void {
    if (typeof window === "undefined") return;
    sessionStorage.setItem(CIV_STORAGE_KEY, JSON.stringify(this.runtime));
  }

  rand(): number {
    return this.privateRand();
  }

  private privateRand(): number {
    this.rng = (Math.imul(this.rng, 48271) + 1) % 2147483647;
    return this.rng / 2147483647;
  }
}

function loadRuntime(key: string): CivilizationRuntime | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CIV_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CivilizationRuntime;
    if (parsed.worldKey !== key) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearCivilizationState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(CIV_STORAGE_KEY);
}
