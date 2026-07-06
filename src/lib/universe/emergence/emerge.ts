import type { CivilizationEngine } from "@/lib/universe/civilization/engine";
import type { CompiledArtifact } from "@/lib/universe/artifacts/types";
import type { ArtifactRevision, EmergenceState, EntityDrift } from "./state";
import { saveEmergence } from "./state";
import { applyEntityDrift } from "./resolve";

type Rng = () => number;

/**
 * The civilization continues while the explorer reads.
 * Mutations are quiet — nothing announces them.
 */
export function emergeTick(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  rng: Rng
): boolean {
  if (rng() > 0.28) return false;

  const tick = engine.runtime.simTick;
  const artifacts = Object.values(engine.presence.artifacts);
  if (!artifacts.length) return false;

  const roll = rng();
  let changed = false;

  if (roll < 0.16) changed = annotateVisual(engine, emergence, tick, rng);
  else if (roll < 0.28) changed = correctNewspaper(engine, emergence, tick, rng);
  else if (roll < 0.38) changed = moveMuseumObject(engine, emergence, tick, rng);
  else if (roll < 0.48) changed = killPerson(engine, emergence, tick, rng);
  else if (roll < 0.58) changed = dissolveCompany(engine, emergence, tick, rng);
  else if (roll < 0.68) changed = renameCity(engine, emergence, tick, rng);
  else if (roll < 0.78) changed = shiftWeather(engine, emergence, tick, rng);
  else if (roll < 0.88) changed = ageReceipt(engine, emergence, tick, rng);
  else changed = driftOffscreen(engine, emergence, tick, rng);

  if (changed) {
    emergence.revisionSeq += 1;
    applyEntityDrift(engine.graph, emergence);
    saveEmergence(emergence);
  }

  return changed;
}

function annotateVisual(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const pool = pickArtifacts(engine, emergence, rng, (a) =>
    ["photo", "film_still", "painting", "drawing"].includes(a.medium)
  );
  const art = pool[0];
  if (!art) return false;

  const notes = [
    `annot. ${tick % 100}`,
    "verso inscription",
    "cataloguer note",
    "later handwriting",
    "faded pencil",
  ];
  return patch(emergence, art.id, tick, {
    appendedLines: [pick(notes, rng)],
  });
}

function correctNewspaper(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const pool = pickArtifacts(engine, emergence, rng, (a) => a.medium === "newspaper");
  const art = pool[0];
  if (!art || !art.lines.length) return false;

  const lineIdx = Math.floor(rng() * art.lines.length);
  const line = resolveLine(art, emergence, lineIdx);
  const words = line.split(/\s+/);
  if (words.length < 3) {
    return patch(emergence, art.id, tick, {
      appendedLines: [`errata p.${(tick % 12) + 1}`],
    });
  }

  const wi = 1 + Math.floor(rng() * (words.length - 2));
  const word = words[wi];
  if (word.length < 4) {
    return patch(emergence, art.id, tick, {
      appendedLines: [`correction filed`],
    });
  }

  const corrected = mutateSpelling(word, rng);
  words[wi] = corrected;
  return patch(emergence, art.id, tick, {
    linePatches: { [lineIdx]: words.join(" ") },
    appendedLines: [`— correction`],
  });
}

function moveMuseumObject(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const pool = pickArtifacts(engine, emergence, rng, (a) =>
    ["museum_label", "monument"].includes(a.medium)
  );
  const art = pool[0];
  if (!art) return false;

  const wings = ["north wing", "basement", "annex B", "gallery 4", "storage"];
  const invIdx = art.lines.findIndex((l) => /INV|REF/i.test(l));

  if (invIdx >= 0) {
    const line = resolveLine(art, emergence, invIdx);
    return patch(emergence, art.id, tick, {
      linePatches: {
        [invIdx]: line.replace(/INV|REF/, "REL"),
      },
      appendedLines: [pick(wings, rng)],
    });
  }

  return patch(emergence, art.id, tick, {
    appendedLines: [pick(wings, rng)],
  });
}

function killPerson(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const people = Object.values(engine.graph.entities).filter(
    (e) =>
      e.type === "person" &&
      !emergence.entityDrift[e.id]?.fate &&
      !e.attributes.status?.includes("deceased")
  );
  const person = pick(people, rng);
  if (!person) return false;

  setEntityDrift(emergence, person.id, tick, {
    fate: "dead",
    attributes: { status: "deceased" },
  });

  const linked = engine.presence.byEntity[person.id] ?? [];
  for (const artId of linked.slice(0, 3)) {
    const art = engine.presence.artifacts[artId];
    if (!art) continue;
    if (art.medium === "passport" || art.medium === "letter") {
      patch(emergence, artId, tick, {
        appendedLines: [`deceased ${engine.world.year - (tick % 3)}`],
      });
    }
  }

  return true;
}

function dissolveCompany(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const companies = Object.values(engine.graph.entities).filter(
    (e) =>
      (e.type === "company" || e.type === "cafe") &&
      !emergence.entityDrift[e.id]?.fate
  );
  const company = pick(companies, rng);
  if (!company) return false;

  setEntityDrift(emergence, company.id, tick, {
    fate: "dissolved",
    attributes: { status: "dissolved" },
  });

  const linked = engine.presence.byEntity[company.id] ?? [];
  for (const artId of linked) {
    const art = engine.presence.artifacts[artId];
    if (!art) continue;
    if (art.medium === "receipt" || art.medium === "invoice") {
      patch(emergence, artId, tick, {
        appendedLines: ["closed"],
      });
    }
  }

  return true;
}

function renameCity(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const cities = Object.values(engine.graph.entities).filter(
    (e) =>
      (e.type === "city" || e.type === "district") &&
      !emergence.entityDrift[e.id]?.fate
  );
  const city = pick(cities, rng);
  if (!city || city.title.length < 5) return false;

  const renamed = mutateSpelling(city.title, rng);
  if (renamed === city.title) return false;

  setEntityDrift(emergence, city.id, tick, {
    fate: "renamed",
    formerTitle: city.title,
    title: renamed,
    attributes: { formerName: city.title },
  });

  return true;
}

function shiftWeather(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const pool = pickArtifacts(engine, emergence, rng, (a) => a.medium === "weather");
  const art = pool[0];
  if (!art) return false;

  const wxIdx = art.lines.findIndex((l) => /°|WX/i.test(l));
  if (wxIdx < 0) return false;

  const line = resolveLine(art, emergence, wxIdx);
  const temp = 8 + Math.floor(rng() * 22);
  const conditions = ["overcast", "clear", "haze", "drizzle", "wind NW", "still air"];
  const next = line.replace(/\d+°[^·]*/, `${temp}° · ${pick(conditions, rng)}`);

  return patch(emergence, art.id, tick, {
    linePatches: { [wxIdx]: next },
  });
}

function ageReceipt(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const pool = pickArtifacts(engine, emergence, rng, (a) =>
    ["receipt", "ticket", "menu"].includes(a.medium)
  );
  const art = pool[0];
  if (!art) return false;

  return patch(emergence, art.id, tick, {
    appendedLines: [pick(["stain", "fold", "watermark", "smudge"], rng)],
  });
}

function driftOffscreen(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  tick: number,
  rng: Rng
): boolean {
  const focusId = engine.runtime.focusId;
  const offscreen = Object.values(engine.presence.artifacts).filter(
    (a) => a.anchorEntityId !== focusId
  );
  const art = pick(offscreen, rng);
  if (!art) return false;

  return patch(emergence, art.id, tick, {
    appendedLines: [pick(["filed", "re-shelved", "misplaced", "recopied"], rng)],
  });
}

function pickArtifacts(
  engine: CivilizationEngine,
  emergence: EmergenceState,
  rng: Rng,
  pred: (a: CompiledArtifact) => boolean
): CompiledArtifact[] {
  const pool = Object.values(engine.presence.artifacts).filter(pred);
  if (!pool.length) return [];
  const art = pool[Math.floor(rng() * pool.length)];
  return [art];
}

function resolveLine(
  art: CompiledArtifact,
  emergence: EmergenceState,
  idx: number
): string {
  const rev = emergence.revisions[art.id];
  return rev?.linePatches?.[idx] ?? art.lines[idx] ?? "";
}

function patch(
  emergence: EmergenceState,
  artifactId: string,
  tick: number,
  delta: Pick<ArtifactRevision, "linePatches" | "appendedLines">
): boolean {
  const prev = emergence.revisions[artifactId];
  emergence.revisions[artifactId] = {
    tick,
    linePatches: { ...prev?.linePatches, ...delta.linePatches },
    appendedLines: [
      ...(prev?.appendedLines ?? []),
      ...(delta.appendedLines ?? []),
    ],
  };
  return true;
}

function setEntityDrift(
  emergence: EmergenceState,
  entityId: string,
  tick: number,
  drift: Omit<EntityDrift, "tick">
): void {
  const prev = emergence.entityDrift[entityId];
  emergence.entityDrift[entityId] = {
    ...prev,
    ...drift,
    tick,
    formerTitle: drift.formerTitle ?? prev?.formerTitle,
    title: drift.title ?? prev?.title,
    attributes: { ...prev?.attributes, ...drift.attributes },
  };
}

function mutateSpelling(word: string, rng: Rng): string {
  if (word.length < 4) return word;
  const kind = Math.floor(rng() * 4);
  const i = 1 + Math.floor(rng() * (word.length - 2));
  switch (kind) {
    case 0:
      return word.slice(0, i) + word[i] + word.slice(i);
    case 1: {
      const vowels = "aeiou";
      const ch = word[i].toLowerCase();
      if (vowels.includes(ch)) {
        const rep = vowels[Math.floor(rng() * vowels.length)];
        return word.slice(0, i) + rep + word.slice(i + 1);
      }
      return word;
    }
    case 2:
      return word.slice(0, i) + word.slice(i + 1);
    case 3:
      return word.slice(0, i + 1) + word[i] + word.slice(i + 1);
    default:
      return word;
  }
}

function pick<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}
