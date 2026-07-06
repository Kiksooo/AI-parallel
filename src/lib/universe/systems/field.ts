import type { WorldPreview } from "@/types/world";
import { seedFromWorld } from "@/lib/universe/history/context";
import type {
  SignalKind,
  SpawnRequest,
  SystemInstance,
  SystemKind,
  SystemSymptom,
  WorldField,
} from "./types";
import { nextInChain } from "./types";

export function createField(world: WorldPreview): WorldField {
  const seed = seedFromWorld(world);
  const field: WorldField = {
    world,
    seed,
    year: -4_000_000_000,
    tick: 0,
    genesisComplete: false,
    discoveryOpen: false,
    systems: {},
    order: [],
    signals: { strain: 0.06 },
    symptoms: [],
    ledger: {},
    rng: seed,
  };

  const uplift = (seed % 1000) / 2500;
  spawnSystem(field, {
    kind: "tectonics",
    parents: [],
    state: { plates: 0.18, uplift },
  });
  return field;
}

export function fieldRand(field: WorldField): number {
  field.rng = (Math.imul(field.rng, 48271) + 1) % 2147483647;
  return field.rng / 2147483647;
}

export function emitSignal(
  field: WorldField,
  kind: SignalKind,
  magnitude: number
): void {
  const prev = field.signals[kind] ?? 0;
  field.signals[kind] = Math.max(0, Math.min(1, prev + magnitude));
}

export function drainSignal(field: WorldField, kind: SignalKind, amount: number): number {
  const prev = field.signals[kind] ?? 0;
  const taken = Math.min(prev, amount);
  field.signals[kind] = Math.max(0, prev - taken);
  return taken;
}

export function spawnSystem(field: WorldField, req: SpawnRequest): string {
  const id = `sys/${req.kind}/${Object.keys(field.systems).length}`;
  const system: SystemInstance = {
    id,
    kind: req.kind,
    bornYear: req.bornYear ?? field.year,
    vitality: 0.35 + fieldRand(field) * 0.4,
    state: { ...(req.state ?? {}) },
    parents: req.parents,
    children: [],
    symptomIds: [],
    dormant: false,
  };

  field.systems[id] = system;
  field.order.push(id);

  for (const pid of req.parents) {
    const parent = field.systems[pid];
    if (parent && !parent.children.includes(id)) {
      parent.children.push(id);
    }
  }

  return id;
}

export function hasKind(field: WorldField, kind: SystemKind): boolean {
  return field.order.some((id) => field.systems[id]?.kind === kind);
}

export function systemsOfKind(field: WorldField, kind: SystemKind): SystemInstance[] {
  return field.order
    .map((id) => field.systems[id])
    .filter((s): s is SystemInstance => Boolean(s && s.kind === kind && !s.dormant));
}

export function emitSymptom(
  field: WorldField,
  system: SystemInstance,
  symptom: Omit<SystemSymptom, "id" | "systemId" | "kind">
): string {
  const id = `sym/${system.kind}/${field.symptoms.length}`;
  const full: SystemSymptom = {
    id,
    systemId: system.id,
    kind: system.kind,
    ...symptom,
  };
  field.symptoms.push(full);
  field.ledger[id] = full;
  system.symptomIds.push(id);
  return id;
}

export function spawnChild(
  field: WorldField,
  parent: SystemInstance,
  state?: Record<string, number>
): string | null {
  const next = nextInChain(parent.kind);
  if (!next || hasKind(field, next)) return null;
  return spawnSystem(field, { kind: next, parents: [parent.id], state });
}
