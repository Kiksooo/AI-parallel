import type { Entity, EntityType } from "@/lib/entity-graph/types";
import type { ArtifactMedium } from "@/lib/universe/artifacts/types";
import { hashStr, pick } from "@/lib/universe/artifacts/context";
import type { WorldPreview } from "@/types/world";
import {
  ALL_DOMAINS,
  DOMAIN_MEDIA,
  mediumDomain,
  type PreservationDomain,
  type PreservationProfile,
} from "./types";

const SIGNALS: [RegExp, PreservationDomain, number][] = [
  [/photograph|portrait|gallery|camera|image|memorial plaque/i, "photograph", 4],
  [/law|court|statute|legal|decree|tribunal|constitution/i, "law", 5],
  [/recipe|kitchen|food|cook|harvest|grain|feast|dining/i, "recipe", 5],
  [/map|survey|cartograph|border|territory|expedition/i, "map", 5],
  [/star|astronom|observatory|comet|eclipse|celestial|orbit/i, "astronomy", 6],
  [/gossip|rumor|scandal|tabloid|hearsay|whisper|meme/i, "gossip", 5],
  [/inventor|catalog|archive|museum|ledger|stock|warehouse/i, "inventory", 5],
  [/song|music|choir|hymn|vinyl|melody|anthem/i, "song", 5],
  [/port|ship|cargo|freight|harbor|maritime|vessel/i, "shipping", 5],
  [/death|obituar|grave|funeral|memorial|deceased/i, "obituary", 5],
  [/dream|vision|oracle|prophecy|sleep|subconscious/i, "dream", 5],
  [/market|trade|merchant|receipt|commerce|shop|economy/i, "commerce", 4],
  [/temple|church|sacred|prayer|ritual|faith|religion/i, "faith", 4],
  [/weather|forecast|climate|storm|season/i, "weather", 3],
  [/passport|identity|citizen|registry|census/i, "identity", 4],
  [/poster|propaganda|banner|rally|election/i, "propaganda", 4],
  [/laboratory|discovery|experiment|science|research|university/i, "science", 4],
];

const ENTITY_HINTS: Partial<Record<EntityType, PreservationDomain[]>> = {
  news: ["gossip", "propaganda"],
  person: ["identity", "obituary", "photograph"],
  city: ["map", "weather"],
  museum: ["inventory", "photograph"],
  cafe: ["recipe", "commerce"],
  company: ["commerce", "shipping"],
  religion: ["faith", "obituary"],
  song: ["song"],
  discovery: ["science", "astronomy", "photograph"],
  conflict: ["law", "gossip"],
  election: ["law", "propaganda"],
  event: ["gossip", "identity"],
  book: ["science", "dream"],
  movie: ["photograph", "propaganda"],
  world: ["astronomy", "map"],
};

/**
 * A civilization is known by what it bothered to preserve.
 * Compiled once — the archive reveals its values.
 */
export class PreservationEngine {
  static compile(world: WorldPreview): PreservationProfile {
    const seed = hashStr(`${world.premise}|memory|${world.title}`);
    const corpus = [
      world.premise,
      world.overview,
      world.culture,
      world.government,
      world.economy,
      world.technology,
      world.dailyLife,
      world.internet,
      ...world.headlines.map((h) => `${h.title} ${h.summary}`),
      ...world.books.map((b) => b.synopsis),
      ...world.memes.map((m) => m.description),
    ]
      .join(" ")
      .toLowerCase();

    const scores = Object.fromEntries(
      ALL_DOMAINS.map((d) => [d, 0])
    ) as Record<PreservationDomain, number>;

    for (const [pattern, domain, weight] of SIGNALS) {
      if (pattern.test(corpus)) scores[domain] += weight;
    }

    for (let i = 0; i < ALL_DOMAINS.length; i++) {
      const d = ALL_DOMAINS[i];
      scores[d] += (hashStr(`${seed}|${d}`) % 5) * 0.4;
    }

    const ranked = [...ALL_DOMAINS].sort((a, b) => scores[b] - scores[a]);
    const max = scores[ranked[0]] || 1;

    const weights = Object.fromEntries(
      ALL_DOMAINS.map((d) => [d, Math.min(1, scores[d] / max)])
    ) as Record<PreservationDomain, number>;

    const dominant = ranked.filter((d) => weights[d] >= 0.72).slice(0, 3);
    if (!dominant.length) dominant.push(ranked[0], ranked[1]);

    const secondary = ranked.filter(
      (d) => !dominant.includes(d) && weights[d] >= 0.35 && weights[d] < 0.72
    );

    const absent = ranked.filter((d) => weights[d] < 0.12);

    return {
      id: `mem/${seed % 99999}`,
      dominant,
      secondary,
      absent,
      weights,
    };
  }

  /** What this civilization would record about an entity — not what the entity is. */
  static mediaForEntity(
    entity: Entity,
    profile: PreservationProfile
  ): ArtifactMedium[] {
    const hinted = ENTITY_HINTS[entity.type] ?? [];
    const pool = new Set<ArtifactMedium>();

    for (const domain of [...profile.dominant, ...profile.secondary]) {
      if (profile.weights[domain] < 0.12) continue;
      for (const m of DOMAIN_MEDIA[domain]) pool.add(m);
    }

    for (const domain of hinted) {
      for (const m of DOMAIN_MEDIA[domain]) {
        if (weightForMedium(m, profile) >= 0.12) pool.add(m);
      }
    }

    const sorted = [...pool].sort(
      (a, b) => weightForMedium(b, profile) - weightForMedium(a, profile)
    );

    const count = 1 + profile.dominant.length;
    return sorted.slice(0, count);
  }

  static crossMedium(
    a: Entity,
    b: Entity,
    profile: PreservationProfile
  ): ArtifactMedium | null {
    const pool = new Set<ArtifactMedium>();
    for (const domain of profile.dominant) {
      for (const m of DOMAIN_MEDIA[domain]) pool.add(m);
    }

    const candidates = [...pool].filter(
      (m) => weightForMedium(m, profile) >= 0.35
    );
    if (!candidates.length) return null;

    const idx =
      hashStr(`${a.id}|${b.id}|${profile.id}`) % candidates.length;
    return candidates[idx];
  }

  static historyMedium(
    profile: PreservationProfile,
    layer: string
  ): ArtifactMedium {
    const layerDomains: Record<string, PreservationDomain[]> = {
      geological: ["map", "science", "astronomy"],
      biological: ["science", "inventory"],
      cultural: ["song", "recipe", "gossip", "photograph"],
      political: ["law", "propaganda", "shipping", "obituary"],
    };

    const domains = layerDomains[layer] ?? profile.dominant;
    for (const d of domains) {
      if (profile.weights[d] >= 0.2) {
        return pick(DOMAIN_MEDIA[d], hashStr(`${profile.id}|${layer}|${d}`));
      }
    }
    return pick(DOMAIN_MEDIA[profile.dominant[0]], hashStr(profile.id));
  }

  static entryMedia(profile: PreservationProfile): ArtifactMedium[] {
    const out: ArtifactMedium[] = [];
    for (const domain of profile.dominant) {
      out.push(...DOMAIN_MEDIA[domain].slice(0, 2));
    }
    return [...new Set(out)];
  }
}

export function weightForMedium(
  medium: ArtifactMedium,
  profile: PreservationProfile
): number {
  const domain = mediumDomain(medium);
  if (!domain) return 0.08;
  if (profile.absent.includes(domain)) return 0;
  return profile.weights[domain];
}

export const compilePreservation = PreservationEngine.compile;
