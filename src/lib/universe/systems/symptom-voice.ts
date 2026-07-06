import type { Era, RecordKind } from "@/lib/universe/history/types";
import type { SystemInstance, SystemKind, WorldField } from "./types";

export interface CausalSymptom {
  era: Era;
  recordKind: RecordKind;
  title: string;
  summary: string;
  entityHint?: string;
  forgotten?: boolean;
  discoverable?: boolean;
}

export function ancestor(
  field: WorldField,
  system: SystemInstance,
  kind: SystemKind
): SystemInstance | undefined {
  const seen = new Set<string>();
  const queue = [...system.parents];
  while (queue.length) {
    const pid = queue.shift()!;
    if (seen.has(pid)) continue;
    seen.add(pid);
    const node = field.systems[pid];
    if (!node) continue;
    if (node.kind === kind) return node;
    queue.push(...node.parents);
  }
  return undefined;
}

export function signalOf(field: WorldField, kind: keyof WorldField["signals"]): number {
  return field.signals[kind] ?? 0;
}

export function voiceSymptom(
  field: WorldField,
  system: SystemInstance,
  rng: () => number
): CausalSymptom | null {
  const s = system.state;

  switch (system.kind) {
    case "tectonics": {
      const plates = s.plates ?? 0;
      if (plates < 0.4) return null;
      return {
        era: "continents",
        recordKind: "continent",
        title: `margin at ${pct(plates)} plate lock`,
        summary: causal(
          `strain ${pct(signalOf(field, "strain"))} buckled crust`,
          `uplift ${pct(s.uplift ?? 0)} raised continental edge`,
          `plates ${pct(plates)} — nothing designed, only pressure`
        ),
      };
    }

    case "rivers": {
      const drainage = s.drainage ?? 0;
      if (drainage < 0.36) return null;
      return {
        era: "oceans",
        recordKind: "ocean",
        title: `drainage ${pct(drainage)}`,
        summary: causal(
          `flow ${pct(signalOf(field, "flow"))} followed fracture lines`,
          `uplift ${pct(signalOf(field, "uplift"))} fed downhill channels`,
          `rivers carved before anyone named them`
        ),
      };
    }

    case "fertility": {
      const soil = s.soil ?? 0;
      if (soil < 0.38) return null;
      return {
        era: "plants",
        recordKind: "plant",
        title: `fertile band ${pct(soil)}`,
        summary: causal(
          `moisture ${pct(signalOf(field, "moisture"))} met silt from rivers`,
          `fertility ${pct(signalOf(field, "fertility"))} where water stalled`,
          `land became growable — not claimed`
        ),
      };
    }

    case "surplus": {
      const food = s.food ?? 0;
      if (food < 0.4) return null;
      return {
        era: "resources",
        recordKind: "resource",
        title: `food surplus ${pct(food)}`,
        summary: causal(
          `fertility ${pct(signalOf(field, "fertility"))} exceeded subsistence`,
          `food ${pct(signalOf(field, "food"))} accumulated seasonally`,
          `surplus appeared because soil permitted it`
        ),
      };
    }

    case "population": {
      const density = s.density ?? 0;
      if (density < 0.35) return null;
      return {
        era: "settlements",
        recordKind: "settlement",
        title: `population ${pct(density)}`,
        summary: causal(
          `food ${pct(signalOf(field, "food"))} supported more mouths`,
          `density ${pct(signalOf(field, "density"))} along river mouths`,
          `people gathered where surplus was reliable`
        ),
      };
    }

    case "cities": {
      const urban = s.urban ?? 0;
      const fert = ancestor(field, system, "fertility");
      const soil = fert?.state.soil ?? signalOf(field, "fertility");
      if (urban < 0.36 || soil < 0.35) return null;
      return {
        era: "settlements",
        recordKind: "city",
        title: `city where geography held (${pct(urban)})`,
        summary: causal(
          `density ${pct(signalOf(field, "density"))} became permanent at fertility ${pct(soil)}`,
          `urban ${pct(urban)} — geography permitted, no founder`,
          `trade sight lines followed water`
        ),
        entityHint: cityHint(soil, signalOf(field, "food"), rng),
      };
    }

    case "trade": {
      const routes = s.routes ?? 0;
      const gradient = s.gradient ?? signalOf(field, "gradient");
      if (routes < 0.34 || gradient < 0.1) return null;
      return {
        era: "trade",
        recordKind: "trade_route",
        title: `trade across ${pct(gradient)} surplus gap`,
        summary: causal(
          `gradient ${pct(gradient)} — resources differed by basin`,
          `exchange ${pct(signalOf(field, "exchange"))} followed deficit`,
          `no merchant invented trade; surplus differed`
        ),
      };
    }

    case "inequality": {
      const gini = s.gini ?? 0;
      if (gini < 0.32) return null;
      return {
        era: "companies",
        recordKind: "company",
        title: `concentration ${pct(gini)}`,
        summary: causal(
          `exchange ${pct(signalOf(field, "exchange"))} pooled at nodes`,
          `concentration ${pct(signalOf(field, "concentration"))} — wealth stuck`,
          `inequality followed trade, not vice versa`
        ),
      };
    }

    case "states": {
      const authority = s.authority ?? 0;
      if (authority < 0.36) return null;
      return {
        era: "kingdoms",
        recordKind: "kingdom",
        title: `state at ${pct(authority)} enforcement`,
        summary: causal(
          `inequality ${pct(signalOf(field, "concentration"))} required coercion`,
          `authority ${pct(authority)} accumulated at trade gates`,
          `states emerged to manage surplus concentration`
        ),
        entityHint: "system/government",
      };
    }

    case "bureaucracy": {
      const admin = s.admin ?? 0;
      if (admin < 0.34) return null;
      return {
        era: "politics",
        recordKind: "law",
        title: `bureaucracy ${pct(admin)}`,
        summary: causal(
          `authority ${pct(signalOf(field, "authority"))} exceeded personal rule`,
          `administration ${pct(signalOf(field, "administration"))} routinized extraction`,
          `offices multiplied because scale demanded it`
        ),
      };
    }

    case "writing": {
      const literacy = s.literacy ?? 0;
      if (literacy < 0.32) return null;
      return {
        era: "languages",
        recordKind: "language",
        title: `writing at ${pct(literacy)} inscription`,
        summary: causal(
          `administration ${pct(signalOf(field, "administration"))} exceeded memory`,
          `inscription ${pct(signalOf(field, "inscription"))} externalized counts`,
          `writing appeared because bureaucracy could not remember`
        ),
      };
    }

    case "archives": {
      const tech = s.tech ?? 0;
      if (tech < 0.3) return null;
      const writing = ancestor(field, system, "writing");
      return {
        era: "modern",
        recordKind: "system",
        title: `${preservationMethod(tech)} storage (${pct(tech)})`,
        summary: causal(
          `inscription ${pct(writing?.state.literacy ?? 0)} met unequal preservation`,
          `preservation ${pct(signalOf(field, "preservation"))} technologies diverged`,
          `archives emerged because materials decayed differently`
        ),
      };
    }

    case "survival": {
      const retention = s.retention ?? 0.5;
      if (retention > 0.34) return null;

      const parent = survivedParent(field, system);
      if (parent) {
        return {
          era: "memes",
          recordKind: "meme",
          title: distort(parent.title),
          summary: causal(
            `"${parent.title}" fell below retention ${pct(retention)}`,
            `forgetting ${pct(signalOf(field, "forgetting"))} replaced record`,
            `myth because history was lost — not composed`
          ),
          forgotten: true,
        };
      }

      return {
        era: "collapse",
        recordKind: "collapse",
        title: `lost at ${pct(retention)} retention`,
        summary: causal(
          `preservation ${pct(signalOf(field, "preservation"))} failed a layer`,
          `retention ${pct(retention)} — what survived is partial`,
          `absence, not narrative`
        ),
        forgotten: true,
      };
    }

    case "discovery": {
      const openness = s.openness ?? 0;
      if (openness < 0.28) return null;
      const survived = field.symptoms.filter((x) => !x.forgotten && x.kind !== "discovery");
      const count = survived.length;
      return {
        era: "modern",
        recordKind: "news",
        title: `trace field ${pct(openness)}`,
        summary: causal(
          `${count} layers survived to be discoverable`,
          `revelation ${pct(signalOf(field, "revelation"))} — microscope, not invention`,
          `we discover what was already there`
        ),
        discoverable: true,
      };
    }

    default:
      return null;
  }
}

export function surplusGradient(field: WorldField, system: SystemInstance): number {
  const surplus = ancestor(field, system, "surplus");
  const fert = ancestor(field, system, "fertility");
  const a = surplus?.state.food ?? 0;
  const b = fert?.state.soil ?? 0;
  return Math.abs(a - b) + (surplus?.state.gradient ?? 0);
}

export function habitableFromChain(field: WorldField, system: SystemInstance): number {
  const fert = ancestor(field, system, "fertility");
  const rivers = ancestor(field, system, "rivers");
  const soil = fert?.state.soil ?? 0;
  const drainage = rivers?.state.drainage ?? 0;
  return Math.max(0, soil * 0.55 + drainage * 0.35);
}

export function preservationGap(field: WorldField, system: SystemInstance): number {
  const writing = ancestor(field, system, "writing");
  const trade = ancestor(field, system, "trade");
  const literacy = writing?.state.literacy ?? 0;
  const routes = trade?.state.routes ?? 0;
  return Math.max(0, literacy * 0.6 + routes * 0.2 - signalOf(field, "forgetting") * 0.4);
}

function survivedParent(field: WorldField, system: SystemInstance): { title: string } | null {
  const chain = system.parents.flatMap((id) => field.systems[id]?.symptomIds ?? []);
  for (let i = chain.length - 1; i >= 0; i--) {
    const sym = field.ledger[chain[i]];
    if (sym && !sym.forgotten) return sym;
  }
  return field.symptoms.filter((x) => !x.forgotten && x.kind === "archives").pop() ?? null;
}

function distort(title: string): string {
  const words = title.split(/\s+/);
  if (words.length < 2) return `${title.slice(0, 8)}… (disputed)`;
  return `${words[0]} … ${words[words.length - 1]} — uncertain`;
}

function pct(n: number): string {
  return `${Math.round(Math.max(0, Math.min(1, n)) * 100)}%`;
}

function causal(...clauses: string[]): string {
  return clauses.join(". ") + ".";
}

function cityHint(fertility: number, food: number, rng: () => number): string {
  if (fertility > 0.5) return "city/coastal";
  if (food > 0.48) return "city/industrial";
  return `city/site-${Math.floor(rng() * 999)}`;
}

function preservationMethod(tech: number): string {
  if (tech > 0.62) return "inscription";
  if (tech > 0.45) return "duplication";
  if (tech > 0.3) return "oral chain";
  return "fragment";
}
