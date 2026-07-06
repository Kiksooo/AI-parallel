import type { ArtifactMedium } from "@/lib/universe/artifacts/types";

/** What a civilization considered worth recording. */
export type PreservationDomain =
  | "photograph"
  | "law"
  | "recipe"
  | "map"
  | "astronomy"
  | "gossip"
  | "inventory"
  | "song"
  | "shipping"
  | "obituary"
  | "dream"
  | "commerce"
  | "faith"
  | "weather"
  | "identity"
  | "propaganda"
  | "science";

export interface PreservationProfile {
  id: string;
  /** What survived most — defines the archive's character */
  dominant: PreservationDomain[];
  secondary: PreservationDomain[];
  /** Domains almost absent from this civilization's record */
  absent: PreservationDomain[];
  weights: Record<PreservationDomain, number>;
}

export const ALL_DOMAINS: PreservationDomain[] = [
  "photograph",
  "law",
  "recipe",
  "map",
  "astronomy",
  "gossip",
  "inventory",
  "song",
  "shipping",
  "obituary",
  "dream",
  "commerce",
  "faith",
  "weather",
  "identity",
  "propaganda",
  "science",
];

/** Mediums each domain preserves */
export const DOMAIN_MEDIA: Record<PreservationDomain, ArtifactMedium[]> = {
  photograph: ["photo", "film_still", "postcard", "painting"],
  law: ["transcript", "form", "ballot", "police_report"],
  recipe: ["recipe", "menu", "notebook"],
  map: ["map", "drawing", "road_sign"],
  astronomy: ["diagram", "satellite", "frequency", "notebook"],
  gossip: ["newspaper", "letter", "diary", "broadcast", "website"],
  inventory: ["catalog_card", "museum_label", "invoice", "shopping_list"],
  song: ["cassette", "audio", "poster"],
  shipping: ["shipping_manifest", "ticket", "receipt", "stamp"],
  obituary: ["gravestone", "newspaper", "missing_poster", "monument"],
  dream: ["diary", "drawing", "letter"],
  commerce: ["receipt", "invoice", "advertisement", "currency", "coin"],
  faith: ["monument", "letter", "museum_label"],
  weather: ["weather", "schedule"],
  identity: ["passport", "identity_card", "ticket"],
  propaganda: ["poster", "advertisement", "magazine", "broadcast"],
  science: ["diagram", "textbook", "museum_label", "audio"],
};

export function mediumDomain(medium: ArtifactMedium): PreservationDomain | null {
  for (const domain of ALL_DOMAINS) {
    if (DOMAIN_MEDIA[domain].includes(medium)) return domain;
  }
  return null;
}
