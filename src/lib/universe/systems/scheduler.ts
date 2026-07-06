import type { WorldPreview } from "@/types/world";
import type { WorldField } from "./types";
import { createField, fieldRand, hasKind, spawnSystem } from "./field";
import { stepSystem } from "./steps";

const GENESIS_TICKS = 800;

export function runGenesis(world: WorldPreview): WorldField {
  const field = createField(world);
  const presentYear = world.year;

  for (let t = 0; t < GENESIS_TICKS; t++) {
    field.tick = t;
    field.year = yearAtGenesisTick(t, GENESIS_TICKS, presentYear);
    tickField(field);
    if (field.discoveryOpen) break;
  }

  field.year = presentYear;

  if (!hasKind(field, "discovery")) {
    const survival = Object.values(field.systems).find((s) => s.kind === "survival");
    const parent = survival?.id ?? field.order[field.order.length - 1];
    if (parent) {
      spawnSystem(field, {
        kind: "discovery",
        parents: [parent],
        state: { openness: 0.2 },
        bornYear: presentYear,
      });
      for (let i = 0; i < 56; i++) tickField(field);
    }
  }

  field.genesisComplete = true;
  return field;
}

export function tickField(field: WorldField): void {
  field.tick += 1;
  decaySignals(field);

  const rng = () => fieldRand(field);
  for (const id of field.order) {
    const system = field.systems[id];
    if (system && !system.dormant) {
      stepSystem(field, system, rng);
    }
  }
}

function yearAtGenesisTick(tick: number, max: number, present: number): number {
  const t = tick / max;
  const deep = -4_000_000_000;
  return Math.floor(deep + (present - deep) * Math.pow(t, 2.15));
}

function decaySignals(field: WorldField): void {
  for (const key of Object.keys(field.signals) as Array<keyof typeof field.signals>) {
    const v = field.signals[key];
    if (v !== undefined) {
      field.signals[key] = v * 0.992;
    }
  }
}
