import type { WorldField, SystemInstance, SystemStep } from "./types";
import { drainSignal, emitSignal, emitSymptom, spawnChild } from "./field";
import {
  habitableFromChain,
  preservationGap,
  signalOf,
  surplusGradient,
  voiceSymptom,
} from "./symptom-voice";

const STEPS: Record<string, SystemStep> = {
  tectonics: stepTectonics,
  rivers: stepRivers,
  fertility: stepFertility,
  surplus: stepSurplus,
  population: stepPopulation,
  cities: stepCities,
  trade: stepTrade,
  inequality: stepInequality,
  states: stepStates,
  bureaucracy: stepBureaucracy,
  writing: stepWriting,
  archives: stepArchives,
  survival: stepSurvival,
  discovery: stepDiscovery,
};

export function stepSystem(
  field: WorldField,
  system: SystemInstance,
  rng: () => number
): void {
  if (system.dormant) return;
  const step = STEPS[system.kind];
  if (step) step(field, system, rng);
  maybeEmit(field, system, rng);
  system.vitality = Math.max(
    0.05,
    Math.min(1, system.vitality + (rng() - 0.48) * 0.02)
  );
}

function maybeEmit(field: WorldField, system: SystemInstance, rng: () => number): void {
  const voice = voiceSymptom(field, system, rng);
  if (!voice) return;

  const limits: Partial<Record<SystemInstance["kind"], number>> = {
    survival: 4,
    discovery: 2,
  };
  const max = limits[system.kind] ?? 1;
  if (system.symptomIds.length >= max) return;

  const last = system.symptomIds.length
    ? field.ledger[system.symptomIds[system.symptomIds.length - 1]]
    : null;
  if (last && last.title === voice.title) return;

  emitSymptom(field, system, {
    era: voice.era,
    recordKind: voice.recordKind,
    year: field.year,
    title: voice.title,
    summary: voice.summary,
    parents: symptomParents(field, system),
    entityHint: voice.entityHint,
    forgotten: voice.forgotten,
    discoverable: voice.discoverable,
  });
}

function stepTectonics(field: WorldField, system: SystemInstance, rng: () => number): void {
  system.state.plates = (system.state.plates ?? 0.18) + rng() * 0.022;
  system.state.uplift = (system.state.uplift ?? 0.1) + system.state.plates * 0.012;
  emitSignal(field, "strain", 0.014 + system.state.uplift * 0.01);
  emitSignal(field, "uplift", system.state.uplift * 0.012);
  if (system.state.plates > 0.55) spawnChild(field, system, { drainage: 0.1 });
}

function stepRivers(field: WorldField, system: SystemInstance, rng: () => number): void {
  const strain = drainSignal(field, "strain", 0.006);
  system.state.drainage =
    (system.state.drainage ?? 0.1) + strain * 2 + signalOf(field, "uplift") * 0.02 + rng() * 0.018;
  emitSignal(field, "flow", system.state.drainage * 0.016);
  emitSignal(field, "moisture", system.state.drainage * 0.014);
  if (system.state.drainage > 0.38) spawnChild(field, system, { soil: 0.15 });
}

function stepFertility(field: WorldField, system: SystemInstance, rng: () => number): void {
  const flow = signalOf(field, "flow");
  const moisture = signalOf(field, "moisture");
  system.state.soil = (system.state.soil ?? 0.15) + flow * 0.02 + moisture * 0.018 + rng() * 0.016;
  emitSignal(field, "fertility", system.state.soil * 0.014);
  if (system.state.soil > 0.4) spawnChild(field, system, { food: 0.12, gradient: 0 });
}

function stepSurplus(field: WorldField, system: SystemInstance, rng: () => number): void {
  const fertility = signalOf(field, "fertility");
  system.state.food = (system.state.food ?? 0.12) + fertility * 0.022 + rng() * 0.014;
  system.state.gradient =
    (system.state.gradient ?? 0) + Math.abs(fertility - system.state.food) * 0.05 + rng() * 0.01;
  emitSignal(field, "food", system.state.food * 0.014);
  emitSignal(field, "gradient", system.state.gradient * 0.012);
  if (system.state.food > 0.44) spawnChild(field, system, { density: 0.1 });
}

function stepPopulation(field: WorldField, system: SystemInstance, rng: () => number): void {
  const food = signalOf(field, "food");
  system.state.density = (system.state.density ?? 0.1) + food * 0.02 + rng() * 0.016;
  emitSignal(field, "density", system.state.density * 0.014);
  const habitable = habitableFromChain(field, system);
  if (system.state.density > 0.38 && habitable > 0.32) {
    spawnChild(field, system, { urban: 0.12 });
  }
}

function stepCities(field: WorldField, system: SystemInstance, rng: () => number): void {
  const density = signalOf(field, "density");
  system.state.urban = (system.state.urban ?? 0.12) + density * 0.018 + rng() * 0.012;
  emitSignal(field, "urban", system.state.urban * 0.014);
  const gradient = surplusGradient(field, system);
  if (system.state.urban > 0.36 && gradient > 0.1) {
    spawnChild(field, system, { routes: 0.1, gradient });
  }
}

function stepTrade(field: WorldField, system: SystemInstance, rng: () => number): void {
  const gradient = system.state.gradient ?? surplusGradient(field, system);
  if (gradient < 0.1) return;
  system.state.routes =
    (system.state.routes ?? 0.1) + gradient * 0.03 + signalOf(field, "food") * 0.01 + rng() * 0.012;
  emitSignal(field, "exchange", system.state.routes * 0.016);
  if (system.state.routes > 0.38) spawnChild(field, system, { gini: 0.15 });
}

function stepInequality(field: WorldField, system: SystemInstance, rng: () => number): void {
  const exchange = signalOf(field, "exchange");
  system.state.gini = (system.state.gini ?? 0.15) + exchange * 0.025 + rng() * 0.01;
  emitSignal(field, "concentration", system.state.gini * 0.018);
  if (system.state.gini > 0.33) spawnChild(field, system, { authority: 0.18 });
}

function stepStates(field: WorldField, system: SystemInstance, rng: () => number): void {
  const concentration = signalOf(field, "concentration");
  system.state.authority =
    (system.state.authority ?? 0.18) + concentration * 0.022 + rng() * 0.014;
  emitSignal(field, "authority", system.state.authority * 0.016);
  if (system.state.authority > 0.38) spawnChild(field, system, { admin: 0.12 });
}

function stepBureaucracy(field: WorldField, system: SystemInstance, rng: () => number): void {
  const authority = signalOf(field, "authority");
  const density = signalOf(field, "density");
  system.state.admin =
    (system.state.admin ?? 0.12) + authority * 0.015 + density * 0.01 + rng() * 0.012;
  emitSignal(field, "administration", system.state.admin * 0.014);
  if (system.state.admin > 0.36) spawnChild(field, system, { literacy: 0.08 });
}

function stepWriting(field: WorldField, system: SystemInstance, rng: () => number): void {
  const admin = signalOf(field, "administration");
  system.state.literacy =
    (system.state.literacy ?? 0.08) + admin * 0.02 + rng() * 0.01;
  emitSignal(field, "inscription", system.state.literacy * 0.014);
  const gap = preservationGap(field, system);
  if (system.state.literacy > 0.32 && gap > 0.08) {
    spawnChild(field, system, { tech: gap * 0.4 });
  }
}

function stepArchives(field: WorldField, system: SystemInstance, rng: () => number): void {
  const gap = preservationGap(field, system);
  system.state.tech = (system.state.tech ?? 0) + gap * 0.022 + signalOf(field, "inscription") * 0.01 + rng() * 0.008;
  emitSignal(field, "preservation", system.state.tech * 0.016);
  if (system.state.tech > 0.3) spawnChild(field, system, { retention: 0.48 });
}

function stepSurvival(field: WorldField, system: SystemInstance, rng: () => number): void {
  const preservation = signalOf(field, "preservation");
  system.state.retention =
    (system.state.retention ?? 0.48) -
    signalOf(field, "forgetting") * 0.016 -
    (1 - preservation) * 0.008 +
    rng() * 0.006;
  emitSignal(field, "retention", system.state.retention * 0.012);

  if (system.state.retention < 0.34) {
    emitSignal(field, "forgetting", 0.024);
  }

  const open = system.state.retention * preservation;
  if (open > 0.14 || system.symptomIds.length > 0) {
    spawnChild(field, system, { openness: open });
  }
}

function stepDiscovery(field: WorldField, system: SystemInstance, rng: () => number): void {
  if (field.discoveryOpen) {
    system.dormant = true;
    return;
  }

  const retention = signalOf(field, "retention");
  const preservation = signalOf(field, "preservation");
  system.state.openness =
    (system.state.openness ?? 0) + retention * 0.02 + preservation * 0.015 + rng() * 0.008;
  emitSignal(field, "revelation", system.state.openness * 0.018);

  for (const sym of field.symptoms) {
    if (!sym.forgotten && sym.discoverable !== false) {
      sym.discoverable = true;
    }
  }

  if (system.state.openness > 0.28) {
    field.discoveryOpen = true;
    field.genesisComplete = true;
    system.dormant = true;
  }
}

function symptomParents(field: WorldField, system: SystemInstance): string[] {
  return system.parents
    .flatMap((pid) => field.systems[pid]?.symptomIds.slice(-1) ?? [])
    .slice(0, 3);
}
