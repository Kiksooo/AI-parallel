import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { WorldSimulation } from "@/lib/entity-graph/world-simulation";
import { ecologyWeight, pickInfluenced } from "./ecology";
import { applyConsequence, makeEvent, pickConsequence } from "./consequences";
import type { EntityLife, LivingState, WorldEvent } from "./types";
import { MAX_EVENTS } from "./types";
import { loadLivingState, saveLivingState, worldKey } from "./persist";
import { observe } from "./observer";

export class LivingUniverse {
  readonly world: WorldPreview;
  readonly sim: WorldSimulation;
  state: LivingState;
  private rng: number;

  constructor(world: WorldPreview) {
    this.world = world;
    this.sim = new WorldSimulation(world);
    const key = worldKey(world);
    const saved = loadLivingState(key);
    this.rng = saved?.simTick ?? world.year;

    if (saved) {
      this.state = saved;
      this.mergeNewEntities();
    } else {
      this.state = this.bootstrap(key);
    }
  }

  get graph(): EntityGraph {
    return this.sim.graph;
  }

  /** Time passed while nobody was looking. */
  catchUp(): WorldEvent[] {
    const elapsed = Date.now() - this.state.lastTickAt;
    const ticks = Math.min(Math.floor(elapsed / 12_000), 120);
    const happened: WorldEvent[] = [];
    for (let i = 0; i < ticks; i++) {
      happened.push(...this.tick(true));
    }
    this.persist();
    return happened;
  }

  /** One heartbeat of existence. */
  tick(silent = false): WorldEvent[] {
    this.state.simTick += 1;
    this.state.lastTickAt = Date.now();
    const batch: WorldEvent[] = [];

    const actors = this.pickActors(3 + (this.rand() % 3));
    let ei = 0;

    for (const actor of actors) {
      const life = this.lifeOf(actor.id);
      if (life.status === "ended" && this.rand() > 0.15) continue;

      const target = pickInfluenced(this.graph, actor, () => this.rand());
      const kind = pickConsequence(actor, target, life, () => this.rand());
      applyConsequence(life, kind, () => this.rand());

      const event = makeEvent(
        this.state.simTick,
        kind,
        actor,
        target,
        this.world.year,
        ei++
      );
      batch.push(event);
      this.state.events.push(event);

      if (target) {
        const tl = this.lifeOf(target.id);
        tl.tension = Math.min(10, tl.tension + 1);
      }

      this.sim.advance(actor.id);
    }

    this.state.events = this.state.events.slice(-MAX_EVENTS);
    if (!silent) this.persist();
    return batch;
  }

  arrive(): void {
    this.catchUp();
    if (!this.state.focusId) {
      const recent = this.state.events[this.state.events.length - 1];
      if (recent) this.state.focusId = recent.subjectId;
    }
  }

  focus(entityId: string): void {
    this.state.focusId = entityId;
    if (!this.state.stumbled.includes(entityId)) {
      this.state.stumbled.push(entityId);
    }
    this.sim.advance(entityId);
    this.persist();
  }

  private tokenCounter = 0;
  private tokenMap = new Map<string, string>();

  issueToken(entityId: string): string {
    const token = `t${this.tokenCounter++}`;
    this.tokenMap.set(token, entityId);
    return token;
  }

  resolveToken(token: string): string | null {
    return this.tokenMap.get(token) ?? null;
  }

  observe() {
    return observe(this);
  }

  recentUnseen(limit = 5): string[] {
    return this.state.events
      .filter((e) => !e.seen)
      .slice(-limit)
      .map((e) => e.line);
  }

  markSeen(ids: string[]): void {
    for (const e of this.state.events) {
      if (ids.includes(e.id)) e.seen = true;
    }
  }

  persist(): void {
    saveLivingState(this.state);
  }

  private bootstrap(key: string): LivingState {
    const lives: Record<string, EntityLife> = {};
    for (const e of Object.values(this.sim.graph.entities)) {
      if (e.type === "world") continue;
      lives[e.id] = {
        entityId: e.id,
        vitality: 4 + (this.rand() % 4),
        age: Math.floor(this.rand() * 20),
        status: "active",
        tension: this.rand() % 3,
      };
    }

    const state: LivingState = {
      worldKey: key,
      simTick: 0,
      lastTickAt: Date.now(),
      lives,
      events: [],
      focusId: null,
      stumbled: [],
    };

    for (let i = 0; i < 8; i++) {
      this.state = state;
      this.tick(true);
    }

    return state;
  }

  private mergeNewEntities(): void {
    for (const e of Object.values(this.sim.graph.entities)) {
      if (!this.state.lives[e.id]) {
        this.state.lives[e.id] = {
          entityId: e.id,
          vitality: 3,
          age: 0,
          status: "rising",
          tension: 1,
        };
      }
    }
  }

  lifeOf(entityId: string): EntityLife {
    if (!this.state.lives[entityId]) {
      this.state.lives[entityId] = {
        entityId,
        vitality: 3,
        age: 0,
        status: "active",
        tension: 1,
      };
    }
    return this.state.lives[entityId];
  }

  private pickActors(count: number) {
    const pool = Object.values(this.sim.graph.entities).filter((e) => e.type !== "world");
    const weighted: typeof pool = [];
    for (const e of pool) {
      const w = Math.ceil(ecologyWeight(e, this.lifeOf(e.id)));
      for (let i = 0; i < w; i++) weighted.push(e);
    }
    const picked: typeof pool = [];
    const used = new Set<string>();
    while (picked.length < count && weighted.length) {
      const e = weighted[Math.floor(this.rand() * weighted.length)];
      if (!used.has(e.id)) {
        used.add(e.id);
        picked.push(e);
      }
    }
    return picked;
  }

  private rand(): number {
    this.rng = (Math.imul(this.rng, 48271) + 1) % 2147483647;
    return this.rng / 2147483647;
  }
}
