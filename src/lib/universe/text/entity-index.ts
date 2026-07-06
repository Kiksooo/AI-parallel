import type { EntityGraph } from "@/lib/entity-graph/types";

export interface EntityPhrase {
  phrase: string;
  entityId: string;
}

export function buildEntityIndex(graph: EntityGraph): EntityPhrase[] {
  const seen = new Set<string>();
  const out: EntityPhrase[] = [];

  for (const entity of Object.values(graph.entities)) {
    if (entity.id === "world") continue;

    const title = entity.title.trim();
    if (title.length > 2 && !seen.has(title.toLowerCase())) {
      seen.add(title.toLowerCase());
      out.push({ phrase: title, entityId: entity.id });
    }

    const words = title.split(/\s+/).filter((w) => w.length > 4);
    for (const word of words) {
      const k = word.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        out.push({ phrase: word, entityId: entity.id });
      }
    }
  }

  out.sort((a, b) => b.phrase.length - a.phrase.length);
  return out;
}
