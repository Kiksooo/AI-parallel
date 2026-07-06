import type { CompiledArtifact } from "@/lib/universe/artifacts/types";
import { linkablePhrases } from "@/lib/universe/artifacts/fields";

export interface ObjectPhrase {
  phrase: string;
  artifactId: string;
}

export function buildObjectIndex(
  artifacts: Record<string, CompiledArtifact>
): ObjectPhrase[] {
  const seen = new Set<string>();
  const out: ObjectPhrase[] = [];

  for (const art of Object.values(artifacts)) {
    for (const phrase of linkablePhrases(art.fields)) {
      const key = phrase.toLowerCase();
      if (phrase.length < 4 || seen.has(key)) continue;
      seen.add(key);
      out.push({ phrase, artifactId: art.id });
    }

    for (const refId of art.artifactRefs) {
      const linked = artifacts[refId];
      if (!linked) continue;
      for (const phrase of linkablePhrases(linked.fields).slice(0, 2)) {
        if (phrase.length < 5) continue;
        const key = `${phrase.toLowerCase()}@${refId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ phrase, artifactId: refId });
      }
    }
  }

  out.sort((a, b) => b.phrase.length - a.phrase.length);
  return out;
}
