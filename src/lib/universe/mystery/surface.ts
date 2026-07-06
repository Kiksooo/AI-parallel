import type { Entity } from "@/lib/entity-graph/types";
import { excerpt } from "@/lib/entity-graph/graph-mutations";
import type { MysteryVault } from "./types";

export function uncertainFragments(
  entity: Entity,
  vault: MysteryVault,
  rng: () => number
): string[] {
  const binding = vault.bindings.get(entity.id);
  const lines: string[] = [];

  if (binding?.tornPages.length) {
    lines.push(binding.tornPages[rng() % binding.tornPages.length]);
  }

  const uncertain = uncertainTemplates(entity, rng);
  lines.push(uncertain[rng() % uncertain.length]);

  if (binding?.contradictions.length && rng() % 2 === 0) {
    const c = binding.contradictions[rng() % binding.contradictions.length];
    lines.push(`Two records disagree. ${c}`);
  } else if (rng() % 3 === 0) {
    lines.push(ambiguityLine(entity, rng));
  }

  if (rng() % 4 === 0) {
    lines.push(nobodyKnows(rng));
  }

  return dedupe(lines).slice(0, 4);
}

export function openQuestions(
  entity: Entity,
  vault: MysteryVault,
  rng: () => number,
  count = 3
): string[] {
  const binding = vault.bindings.get(entity.id);
  const pool: string[] = [...(binding?.questions ?? [])];

  pool.push(
    `Wait — what IS ${entity.title.toLowerCase()}?`,
    `Why does ${entity.title.toLowerCase()} feel wrong?`,
    "Who deleted the rest of this?",
    "Which version do you trust?",
    "What are they not telling you?"
  );

  const shuffled = shuffle(pool, rng);
  return shuffled.slice(0, count);
}

export function uncertainElsewhere(
  vault: MysteryVault,
  rng: () => number
): string {
  const pool = [
    ...vault.ambient,
    "A story ends mid-sentence.",
    "Nobody knows who started the rumor.",
    "The archive is closed until further notice.",
    "Two witnesses. Zero agreement.",
    "Something older than the records.",
    "They stopped teaching this in school.",
    "The map was updated overnight.",
    "A broadcast from an empty room.",
  ];
  return pool[rng() % pool.length];
}

export function curiousPull(entity: Entity, rng: () => number): string {
  const t = entity.title.toLowerCase();
  const pools = [
    `wait — ${t}?`,
    `that can't be real`,
    `what is THAT`,
    `why is ${t} everywhere`,
    `who erased ${t}`,
    `the ${t} thing again`,
    `3am ${t}`,
    `don't open ${t}`,
    `everyone lies about ${t}`,
    `the missing page on ${t}`,
    `did ${t} happen`,
    `wrong timeline — ${t}`,
  ];

  if (entity.id.startsWith("mystery/")) {
    pools.push("no. what.", "that shouldn't exist", "keep digging");
  }

  return pools[rng() % pools.length];
}

function uncertainTemplates(entity: Entity, rng: () => number): string[] {
  const t = entity.title;
  return [
    `A torn page mentions ${t.toLowerCase()}. The rest burned.`,
    `${t}. Half-remembered. Might be propaganda.`,
    `Someone swears ${t.toLowerCase()} is real. Someone swears it isn't.`,
    excerpt(entity.summary, 55) + " [illegible]",
    `You find a reference to ${t.toLowerCase()}. No context.`,
    `Graffiti: ${t.toLowerCase()} was here. When?`,
    `A child describes ${t.toLowerCase()}. Adults change the subject.`,
  ];
}

function ambiguityLine(entity: Entity, rng: () => number): string {
  const lines = [
    `Historians disagree about ${entity.title.toLowerCase()}.`,
    `The official story about ${entity.title.toLowerCase()} collapsed last year.`,
    `Memory of ${entity.title.toLowerCase()} differs by district.`,
    `Nobody alive claims to have seen ${entity.title.toLowerCase()} firsthand.`,
    `Government memo: do not discuss ${entity.title.toLowerCase()}.`,
  ];
  return lines[rng() % lines.length];
}

function nobodyKnows(rng: () => number): string {
  const lines = [
    "Nobody knows.",
    "The archive burned.",
    "They were rewritten.",
    "Ask again in ten years.",
    "Classified. Forever.",
    "Even the experts shrug.",
    "The answer was removed.",
  ];
  return lines[rng() % lines.length];
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  return items.filter((s) => {
    const k = s.slice(0, 35);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
