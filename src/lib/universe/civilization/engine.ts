import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { WorldSimulation } from "@/lib/entity-graph/world-simulation";
import { layersBeneath, type CivilizationMemory } from "./memory";
import { processTick } from "./process-tick";
import type { CivilizationRuntime, CivilizationProcesses, SurfaceSymptom } from "./types";
import {
  CIV_STORAGE_KEY,
  MAX_CATCHUP,
  MAX_SYMPTOMS,
  MS_PER_TICK,
  freshProcesses,
} from "./types";
import { compilePresence, type WorldPresence } from "@/lib/universe/emergence";
import { emergeTick } from "@/lib/universe/emergence/emerge";
import { applyEntityDrift } from "@/lib/universe/emergence/resolve";
import {
  type EmergenceState,
  freshEmergence,
  loadEmergence,
  saveEmergence,
} from "@/lib/universe/emergence/state";
import { observePresence } from "@/lib/universe/wonder/observe";
import type { MysteryVault } from "@/lib/universe/mystery/types";
import { worldKey } from "@/lib/universe/living/persist";
import type { CulturalMaterialLanguage } from "@/lib/universe/visual-language";
import type { PreservationProfile } from "@/lib/universe/preservation";
import {
  UniverseCompiler,
  type CompiledUniverse,
} from "@/lib/universe/compiler";
import { tickField, type WorldField } from "@/lib/universe/systems";

export class CivilizationEngine {
  readonly world: WorldPreview;
  readonly universe: CompiledUniverse;
  readonly sim: WorldSimulation;
  readonly memory: CivilizationMemory;
  readonly mystery: MysteryVault;
  readonly presence: WorldPresence;
  readonly material: CulturalMaterialLanguage;
  readonly preservation: PreservationProfile;
  readonly emergence: EmergenceState;
  runtime: CivilizationRuntime;
  private rng: number;
  private tokenMap = new Map<string, string>();
  private tokenCounter = 0;

  constructor(world: WorldPreview) {
    this.world = world;
    const key = worldKey(world);
    this.universe = UniverseCompiler.compile(world);
    const { graph, chronicle, memory, mystery, material, preservation } =
      this.universe;

    this.mystery = mystery;
    this.sim = new WorldSimulation(world);
    this.sim.graph = graph;
    this.memory = memory;
    this.material = material;
    this.preservation = preservation;
    this.presence = compilePresence(this.universe);
    this.emergence = loadEmergence(key) ?? freshEmergence(key);
    applyEntityDrift(graph, this.emergence);

    const saved = loadRuntime(key);
    this.rng = saved?.simTick ?? chronicle.seed;

    this.runtime = saved ?? {
      worldKey: key,
      simTick: 0,
      lastTickAt: Date.now(),
      processes: freshProcesses(),
      symptoms: [],
      focusId: null,
      focusArtifactId: null,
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

    this.universe.field.year = this.world.year;
    tickField(this.universe.field);
    syncProcessesFromField(this.runtime.processes, this.universe.field);

    const batch = processTick(
      this.runtime.simTick,
      this.runtime.processes,
      this.memory,
      this.graph,
      () => this.privateRand()
    );

    emergeTick(this, this.emergence, () => this.privateRand());

    this.runtime.symptoms.push(...batch);
    this.runtime.symptoms = this.runtime.symptoms.slice(-MAX_SYMPTOMS);

    if (!silent) {
      this.persist();
      saveEmergence(this.emergence);
    }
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

  focusArtifact(artifactId: string): void {
    this.runtime.focusArtifactId = artifactId;
    const art = this.presence.artifacts[artifactId];
    if (art) this.runtime.focusId = art.anchorEntityId;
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
    if (parsed.focusArtifactId === undefined) parsed.focusArtifactId = null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearCivilizationState(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(CIV_STORAGE_KEY);
}

/** Bridge live system signals into the legacy process scalars the symptom emitter reads. */
function syncProcessesFromField(
  processes: CivilizationProcesses,
  field: WorldField
): void {
  const s = field.signals;
  processes.geological.strain = s.strain ?? processes.geological.strain;
  processes.biological.drift = s.fertility ?? processes.biological.drift;
  processes.cultural.divergence = s.inscription ?? processes.cultural.divergence;
  processes.political.pressure = s.concentration ?? processes.political.pressure;
  processes.political.tradeFlux = s.exchange ?? processes.political.tradeFlux;
  processes.political.reaction = s.authority ?? processes.political.reaction;
}
