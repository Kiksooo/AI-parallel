import type { Entity } from "@/lib/entity-graph/types";
import type { ConsequenceKind, EntityLife, WorldEvent } from "./types";

type Rng = () => number;

export function consequenceLine(
  kind: ConsequenceKind,
  actor: Entity,
  target: Entity | null,
  worldYear: number
): string {
  const a = actor.title;
  const t = target?.title ?? "the city";

  const lines: Record<ConsequenceKind, string[]> = {
    awoke: [`${a} woke before dawn. Something is moving.`, `${a} is awake. The day already started without you.`],
    died: [`${a} is gone. Obituaries disagree on the year.`, `Word of ${a}'s death spread before confirmation.`],
    rose: [`${a} rose to power while elsewhere life continued.`, `Children now sing ${a}'s name in school.`],
    decided: [`${a} decided. Paperwork followed. Lives shifted.`, `A decision from ${a} changed the week.`],
    launched: [`${a} launched something. Markets noticed.`, `${a} released what they'd been building in secret.`],
    collapsed: [`${a} collapsed. Workers learned from a notification.`, `${a} fell apart. Causes already argued.`],
    escalated: [`${a} escalated. Sirens in a district you weren't in.`, `${a} worsened while the world kept turning.`],
    ceased: [`${a} stopped. Quiet that felt loud.`, `The ${a.toLowerCase()} ended. Not everyone noticed yet.`],
    split: [`${a} split. Two versions now.`, `${a} fractured. Both sides claim origin.`],
    merged: [`${a} merged with ${t}. A new name forms.`, `${a} and ${t} became one story.`],
    spread: [`${a} spread. You saw it twice before you understood.`, `${a} is everywhere now. It wasn't yesterday.`],
    faded: [`${a} faded. Old people still mention it.`, `${a} is leaving living memory.`],
    wrote: [`${a} wrote. The manuscript already leaked.`, `Someone read ${a}'s words at a bus stop.`],
    banned: [`${a} was banned. Copies multiplied.`, `They outlawed ${a.toLowerCase()}. That never works.`],
    expanded: [`${a} expanded into ${t}. Maps outdated overnight.`, `${a} grew. Rent changed somewhere.`],
    buried: [`${a} was buried. Archives sealed.`, `Knowledge of ${a} was buried on purpose.`],
    replaced: [`${a} replaced ${t}. The old version haunts comments.`, `${t} was replaced by ${a}.`],
    rumor: [`A rumor about ${a} outran the truth.`, `Everyone is saying something about ${a}.`],
    elected: [`${a} was elected. Half the country expected it.`, `Votes for ${a} were counted while you slept.`],
    protest: [`Streets filled because of ${a}.`, `A protest tied to ${a} blocked a bridge.`],
    broadcast: [`A broadcast mentioned ${a}. Frequency unregistered.`, `${a} was named on a dead channel.`],
  };

  const pool = lines[kind];
  return pool[Math.floor(Math.random() * pool.length)].replace("$YEAR", String(worldYear));
}

export function pickConsequence(
  actor: Entity,
  target: Entity | null,
  life: EntityLife,
  rng: Rng
): ConsequenceKind {
  const byType: Partial<Record<string, ConsequenceKind[]>> = {
    person: ["awoke", "died", "rose", "wrote", "rumor", "elected", "protest"],
    company: ["launched", "collapsed", "merged", "replaced"],
    conflict: ["escalated", "ceased", "spread", "protest"],
    religion: ["split", "merged", "banned", "spread"],
    city: ["expanded", "faded", "protest"],
    meme: ["spread", "faded", "replaced"],
    discovery: ["replaced", "banned", "spread"],
    news: ["spread", "rumor", "broadcast"],
    party: ["split", "elected", "protest"],
    election: ["decided", "rumor", "protest"],
    scandal: ["spread", "buried", "broadcast"],
    country: ["expanded", "decided", "escalated"],
    book: ["spread", "banned", "faded"],
    movie: ["spread", "faded", "launched"],
    product: ["launched", "faded", "replaced"],
    system: ["decided", "banned", "buried"],
    network: ["broadcast", "spread", "rumor"],
  };

  const pool = byType[actor.type] ?? ["rumor", "spread", "faded"];
  if (life.status === "declining") pool.push("faded", "collapsed", "died");
  if (life.status === "rising") pool.push("rose", "launched", "spread");

  return pool[Math.floor(rng() * pool.length)];
}

export function applyConsequence(
  life: EntityLife,
  kind: ConsequenceKind,
  rng: Rng
): void {
  life.age += 1;

  switch (kind) {
    case "died":
    case "collapsed":
    case "ceased":
    case "buried":
    case "faded":
      life.vitality = Math.max(0, life.vitality - 3);
      life.status = life.vitality <= 0 ? "ended" : "declining";
      break;
    case "rose":
    case "launched":
    case "spread":
    case "escalated":
    case "elected":
      life.vitality = Math.min(10, life.vitality + 2);
      life.status = "rising";
      life.tension += 1;
      break;
    case "split":
    case "protest":
    case "rumor":
    case "banned":
      life.tension = Math.min(10, life.tension + 2);
      life.status = "active";
      break;
    default:
      life.vitality = Math.min(10, life.vitality + 1);
      life.status = "active";
  }

  if (rng() < 0.08) life.tension = Math.max(0, life.tension - 1);
}

export function makeEvent(
  tick: number,
  kind: ConsequenceKind,
  actor: Entity,
  target: Entity | null,
  worldYear: number,
  eventIndex: number
): WorldEvent {
  return {
    id: `evt/${tick}/${eventIndex}`,
    tick,
    at: Date.now(),
    kind,
    subjectId: actor.id,
    objectId: target?.id,
    line: consequenceLine(kind, actor, target, worldYear),
    seen: false,
  };
}
