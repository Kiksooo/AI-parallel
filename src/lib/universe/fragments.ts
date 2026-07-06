import type { Entity } from "@/lib/entity-graph/types";
import { excerpt } from "@/lib/entity-graph/graph-mutations";

type FragmentFn = (
  title: string,
  summary: string,
  mentions: string[],
  rng: () => number
) => string;

export function fragmentsFor(
  entity: Entity,
  mentions: string[],
  rng: () => number
): string[] {
  const pieces: string[] = [];
  const t = entity.title;
  const s = entity.summary;

  const templates = templatesFor(entity);
  const count = 2 + (rng() % 3);

  for (let i = 0; i < count; i++) {
    const tpl = templates[(rng() + i) % templates.length];
    pieces.push(tpl(t, s, mentions, rng));
  }

  return dedupe(pieces).slice(0, 5);
}

export function elsewhereLine(entity: Entity, rng: () => number): string {
  const pools = [
    () => `Somewhere: ${entity.title.toLowerCase()}.`,
    () => `A notification you can't place: ${excerpt(entity.summary, 55)}`,
    () => `${entity.title} trends without context.`,
    () => `They argue about ${entity.title} on the late feed.`,
    () => `Rain. ${excerpt(entity.summary, 45)}`,
    () => `A stranger says: "${excerpt(entity.summary, 50)}"`,
    () => `${entity.title} — again.`,
  ];
  return pools[rng() % pools.length]();
}

export function pullText(entity: Entity, rng: () => number, visited: boolean): string {
  const t = entity.title;
  const pools = [
    () => (visited ? `why ${t.toLowerCase()} again` : `what is ${t.toLowerCase()}`),
    () => `that name — ${t}`,
    () => `the thing about ${t.toLowerCase()}`,
    () => `someone said ${t.split(" ")[0]}`,
    () => `you keep seeing ${t.toLowerCase()}`,
    () => `wrong turn toward ${t.toLowerCase()}`,
    () => `don't look up ${t.toLowerCase()}`,
    () => `3am: ${t.toLowerCase()}`,
    () => `a door labeled ${t.toLowerCase()}`,
    () => `the ${t.toLowerCase()} rabbit hole`,
    () => `who benefits from ${t.toLowerCase()}`,
    () => `forgotten: ${t.toLowerCase()}`,
  ];

  if (entity.type === "person") {
    pools.push(
      () => `their face — ${t}`,
      () => `follow ${t.split(" ")[0]}`,
      () => `${t}'s name in the margins`
    );
  }
  if (entity.type === "country" && entity.attributes.status === "Extinct") {
    pools.push(
      () => `maps that still show ${t.toLowerCase()}`,
      () => `the country that was erased`
    );
  }
  if (entity.id.includes("station")) {
    pools.push(() => `the dead signal from ${t.toLowerCase()}`);
  }
  if (entity.id.includes("fake") || entity.attributes.role?.includes("disputed")) {
    pools.push(() => `did ${t.toLowerCase()} ever exist`);
  }

  return pools[rng() % pools.length]();
}

function templatesFor(entity: Entity): FragmentFn[] {
  const base: FragmentFn[] = [
    (_t, s) => excerpt(s, 90),
    (t) => `You overhear: "${t.toLowerCase()}."`,
    (t, s) => `${t}. ${excerpt(s, 60)}`,
    (_t, s, m) =>
      m.length ? `Mentioned in passing: ${m[0]}. ${excerpt(s, 40)}` : excerpt(s, 70),
    (t) => `It keeps surfacing — ${t.toLowerCase()}.`,
    (_t, s) => excerpt(s, 75),
  ];

  const byType: Partial<Record<string, FragmentFn[]>> = {
    person: [
      (t, s) => `${t} brushes past. ${excerpt(s, 50)}`,
      (t) => `A photo of ${t} on a wall.`,
      (_t, s, m) => `${m[0] ?? "Someone"} won't stop talking. ${excerpt(s, 45)}`,
    ],
    company: [
      (t) => `Logo: ${t}.`,
      (t, s) => `The corporation ${t}. ${excerpt(s, 55)}`,
    ],
    scandal: [
      (_t, s) => `Whispered: ${excerpt(s, 70)}`,
      (t) => `They deleted the thread about ${t.toLowerCase()}.`,
    ],
    conflict: [
      (_t, s) => `Distant. ${excerpt(s, 65)}`,
      (t) => `Smoke toward ${t.toLowerCase()}.`,
    ],
    meme: [
      (t) => `Your feed: ${t.toLowerCase()}`,
      (_t, s) => excerpt(s, 60),
    ],
    song: [
      (t) => `A song — ${t.toLowerCase()} — from nowhere.`,
    ],
    place: [
      (t) => `Coordinates for ${t}. Classified.`,
      (t, s) => `${t}. ${excerpt(s, 50)}`,
    ],
    discovery: [
      (t, s) => `Paper: ${t}. ${excerpt(s, 55)}`,
      (t) => `They banned discussion of ${t.toLowerCase()}.`,
    ],
    religion: [
      (t) => `Chalk symbol: ${t.toLowerCase()}.`,
      (_t, s) => excerpt(s, 65),
    ],
    country: [
      (t, s) => `${t}. ${excerpt(s, 60)}`,
      (t) => entity.attributes.status === "Extinct"
        ? `Ruins. ${t}. Still on old maps.`
        : `Border crossing toward ${t.toLowerCase()}.`,
    ],
  };

  return [...(byType[entity.type] ?? []), ...base];
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  return items.filter((s) => {
    const k = s.slice(0, 40);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
