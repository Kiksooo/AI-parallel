import type { Entity, EntityType } from "@/lib/entity-graph/types";
import type { MemoryNode } from "@/lib/universe/civilization/memory";
import type { ArtifactMedium } from "./types";
import {
  clip,
  hashStr,
  money,
  pad,
  pick,
  type CulturalContext,
} from "./context";

export interface TemplateDraft {
  medium: ArtifactMedium;
  lines: string[];
  entityRefs: string[];
}

const CONDITIONS = [
  "overcast",
  "clear",
  "haze",
  "drizzle",
  "wind NW",
  "fog lifting",
  "still air",
  "dust haze",
];

const MEALS = ["breakfast", "lunch", "supper", "evening"];
const INGREDIENTS = ["salt", "grain", "oil", "herbs", "fish", "root", "spice"];

export function primaryMediaFor(type: EntityType): ArtifactMedium[] {
  switch (type) {
    case "news":
      return ["newspaper", "broadcast"];
    case "person":
      return ["passport", "letter", "identity_card", "postcard"];
    case "city":
      return ["weather", "map", "shipping_manifest"];
    case "district":
    case "place":
      return ["map", "photo"];
    case "building":
      return ["ticket", "drawing"];
    case "museum":
      return ["museum_label", "photo", "catalog_card"];
    case "cafe":
      return ["menu", "receipt"];
    case "company":
      return ["receipt", "invoice", "shipping_manifest"];
    case "university":
      return ["schedule", "textbook", "notebook"];
    case "advertisement":
      return ["advertisement", "poster"];
    case "event":
      return ["ticket", "newspaper"];
    case "election":
      return ["ballot", "poster", "newspaper"];
    case "conflict":
      return ["transcript", "missing_poster"];
    case "movie":
      return ["poster", "film_still", "ticket"];
    case "book":
      return ["magazine", "textbook"];
    case "song":
      return ["poster", "audio"];
    case "sport":
      return ["newspaper", "ticket"];
    case "discovery":
      return ["museum_label", "photo", "drawing"];
    case "religion":
      return ["monument", "letter"];
    case "party":
      return ["poster", "form"];
    case "product":
      return ["receipt", "advertisement"];
    case "meme":
      return ["website", "qr"];
    case "network":
      return ["frequency", "schedule"];
    case "system":
      return ["form", "schedule"];
    case "scandal":
      return ["transcript", "newspaper"];
    case "country":
      return ["map", "weather", "currency", "stamp"];
    case "world":
      return ["weather"];
    default:
      return ["monument", "photo"];
  }
}

export function crossMedia(
  a: Entity,
  b: Entity
): ArtifactMedium | null {
  const pair = `${a.type}:${b.type}`;
  const table: Record<string, ArtifactMedium> = {
    "person:news": "newspaper",
    "person:event": "ticket",
    "person:movie": "poster",
    "person:election": "ballot",
    "city:event": "weather",
    "city:conflict": "newspaper",
    "museum:person": "museum_label",
    "museum:discovery": "photo",
    "museum:place": "catalog_card",
    "place:city": "shipping_manifest",
    "city:country": "map",
    "cafe:person": "receipt",
    "company:product": "invoice",
    "movie:person": "film_still",
    "book:person": "letter",
    "news:event": "newspaper",
    "place:discovery": "photo",
    "building:event": "ticket",
    "advertisement:product": "advertisement",
    "sport:city": "newspaper",
    "song:person": "audio",
    "conflict:person": "missing_poster",
  };
  if (table[pair]) return table[pair];
  if (table[`${b.type}:${a.type}`]) return table[`${b.type}:${a.type}`];
  return "newspaper";
}

export function draftArtifact(
  medium: ArtifactMedium,
  ctx: CulturalContext,
  variant = 0
): TemplateDraft {
  const seed = hashStr(`${ctx.anchor.id}|${medium}|${variant}|${ctx.seed}`);
  switch (medium) {
    case "newspaper":
      return newspaper(ctx, seed);
    case "photo":
      return photo(ctx, seed);
    case "painting":
      return painting(ctx, seed);
    case "museum_label":
      return museumLabel(ctx, seed);
    case "audio":
      return audio(ctx, seed);
    case "film_still":
      return filmStill(ctx, seed);
    case "advertisement":
      return advertisement(ctx, seed);
    case "transcript":
      return transcript(ctx, seed);
    case "passport":
      return passport(ctx, seed);
    case "map":
      return mapArtifact(ctx, seed);
    case "ticket":
      return ticket(ctx, seed);
    case "receipt":
      return receipt(ctx, seed);
    case "menu":
      return menu(ctx, seed);
    case "weather":
      return weather(ctx, seed);
    case "letter":
      return letter(ctx, seed);
    case "diary":
      return diary(ctx, seed);
    case "notebook":
      return notebook(ctx, seed);
    case "textbook":
      return textbook(ctx, seed);
    case "recipe":
      return recipe(ctx, seed);
    case "form":
      return form(ctx, seed);
    case "poster":
      return poster(ctx, seed);
    case "magazine":
      return magazine(ctx, seed);
    case "ballot":
      return ballot(ctx, seed);
    case "missing_poster":
      return missingPoster(ctx, seed);
    case "drawing":
      return drawing(ctx, seed);
    case "schedule":
      return schedule(ctx, seed);
    case "broadcast":
      return broadcast(ctx, seed);
    case "road_sign":
      return roadSign(ctx, seed);
    case "frequency":
      return frequency(ctx, seed);
    case "invoice":
      return invoice(ctx, seed);
    case "shopping_list":
      return shoppingList(ctx, seed);
    case "website":
      return website(ctx, seed);
    case "qr":
      return qr(ctx, seed);
    case "monument":
      return monument(ctx, seed);
    case "postcard": {
      const place = ctx.related.find((e) =>
        ["city", "place", "district"].includes(e.type)
      );
      return {
        medium: "postcard",
        lines: [
          clip(place?.title ?? ctx.anchor.title, 28),
          clip(ctx.anchor.title, 40),
          pick(["POST", "AIR", "PAR AVION"], seed),
          `${ctx.year}`,
        ],
        entityRefs: refs(ctx, place ? [place.id] : []),
      };
    }
    case "catalog_card": {
      const d = museumLabel(ctx, seed);
      return { ...d, medium: "catalog_card" };
    }
    case "shipping_manifest": {
      const port = ctx.related.find((e) =>
        ["city", "place", "building"].includes(e.type)
      );
      return {
        medium: "shipping_manifest",
        lines: [
          clip(`MV ${ctx.anchor.title.split(/\s+/)[0] ?? "CARGO"}`, 24),
          clip(port?.title ?? "PORT", 28),
          clip(ctx.related[1]?.title ?? ctx.anchor.title, 32),
          `${ctx.year}-${pad((seed % 11) + 1)}`,
        ],
        entityRefs: refs(ctx, port ? [port.id] : []),
      };
    }
    case "identity_card": {
      const d = passport(ctx, seed);
      return {
        ...d,
        medium: "identity_card",
        lines: [
          clip(ctx.world.title.split(/\s+/)[0] ?? "STATE", 16).toUpperCase(),
          clip(ctx.anchor.title, 32),
          `ID-${pad((seed % 89999) + 10000, 5)}`,
          `${ctx.year + 5}`,
        ],
      };
    }
    case "coin":
      return {
        medium: "coin",
        lines: [
          pick(["1", "2", "5", "10", "20"], seed),
          clip(ctx.anchor.title.split(/\s+/)[0] ?? "MINT", 16),
          `${ctx.year - (seed % 80)}`,
          pick(["bronze", "silver", "nickel", "gold"], seed),
        ],
        entityRefs: refs(ctx),
      };
    case "currency":
      return {
        medium: "currency",
        lines: [
          clip(ctx.world.title.split(/\s+/)[0] ?? "BANK", 20).toUpperCase(),
          `${(seed % 90) + 10}`,
          pick(["RESERVE", "TREASURY", "CENTRAL"], seed),
          `${ctx.year}`,
        ],
        entityRefs: refs(ctx),
      };
    case "cassette": {
      const d = poster(ctx, seed);
      return { ...d, medium: "cassette" };
    }
    case "police_report": {
      const d = transcript(ctx, seed);
      return { ...d, medium: "police_report" };
    }
    case "diagram": {
      const d = drawing(ctx, seed);
      return { ...d, medium: "diagram" };
    }
    case "satellite": {
      const d = photo(ctx, seed);
      return { ...d, medium: "satellite" };
    }
    case "gravestone":
      return {
        medium: "gravestone",
        lines: [
          ctx.anchor.title.toUpperCase(),
          `${ctx.year - 40} — ${ctx.year}`,
          pick(["REST", "BELOVED", "REMEMBERED"], seed),
        ],
        entityRefs: refs(ctx),
      };
    case "stamp":
      return {
        medium: "stamp",
        lines: [
          clip(ctx.world.title.split(/\s+/)[0] ?? "POST", 18).toUpperCase(),
          `${(seed % 90) + 5}`,
          clip(ctx.anchor.title, 24),
          `${ctx.year}`,
        ],
        entityRefs: refs(ctx),
      };
    default:
      return monument(ctx, seed);
  }
}

export function historyDraft(
  node: MemoryNode,
  ctx: CulturalContext,
  variant: number
): TemplateDraft {
  const seed = hashStr(`${node.id}|hist|${variant}`);
  const medium: ArtifactMedium =
    node.layer === "geological"
      ? "drawing"
      : node.layer === "biological"
        ? "museum_label"
        : node.layer === "cultural"
          ? "textbook"
          : "form";

  return {
    medium,
    lines: [
      node.title.slice(0, 36).toUpperCase(),
      `${node.year} · ${node.layer.slice(0, 4).toUpperCase()}`,
      clip(node.fragment, 52),
      `REF ${pad(seed % 9999, 4)}`,
    ],
    entityRefs: [node.id],
  };
}

function refs(ctx: CulturalContext, extra: string[] = []): string[] {
  const ids = [ctx.anchor.id, ...ctx.related.map((e) => e.id), ...extra];
  return [...new Set(ids)];
}

function newspaper(ctx: CulturalContext, seed: number): TemplateDraft {
  const masthead = ctx.world.title.split(/\s+/).slice(0, 2).join(" ").toUpperCase();
  const date = `${ctx.year - (seed % 3)}-${pad((seed % 11) + 1)}-${pad((seed % 27) + 1)}`;
  const place = ctx.related.find((e) => e.type === "city")?.title ?? "CITY";
  const witness = ctx.related.find((e) => e.type === "person");
  return {
    medium: "newspaper",
    lines: [
      `${masthead} HERALD`,
      `${date} · ${place.toUpperCase()} EDITION`,
      ctx.anchor.title.toUpperCase(),
      witness
        ? clip(`${witness.title} — ${pick(["seen", "quoted", "named"], seed)}`, 48)
        : clip(ctx.anchor.attributes.section ?? "FRONT PAGE", 48),
      pick(["CONTINUED P.4", "LATE EDITION", "EXTRA"], seed),
    ],
    entityRefs: refs(ctx, witness ? [witness.id] : []),
  };
}

function photo(ctx: CulturalContext, seed: number): TemplateDraft {
  const place = ctx.related.find((e) =>
    ["place", "city", "building", "museum"].includes(e.type)
  );
  return {
    medium: "photo",
    lines: [
      clip(ctx.anchor.title, 42),
      place ? clip(place.title, 36) : `${ctx.year}`,
      `NEG ${pad((seed % 8999) + 1000, 4)}`,
      pick(["unlabeled", "archived", "contact sheet"], seed),
    ],
    entityRefs: refs(ctx, place ? [place.id] : []),
  };
}

function painting(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "painting",
    lines: [
      clip(ctx.anchor.title, 38),
      `oil · ${ctx.year - (seed % 40)}`,
      pick(["unsigned", "studio mark", "collection"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function museumLabel(ctx: CulturalContext, seed: number): TemplateDraft {
  const material = pick(["bronze", "clay", "fiber", "stone", "paper"], seed);
  return {
    medium: "museum_label",
    lines: [
      ctx.anchor.title.toUpperCase(),
      `${ctx.year - (seed % 200)} · ${material}`,
      clip(ctx.layers[0] ?? ctx.related[0]?.title ?? "catalogued", 44),
      `INV ${pad((seed % 99999) + 1, 5)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function audio(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "audio",
    lines: [
      `REC ${pad((seed % 899) + 100, 3)}`,
      clip(ctx.anchor.title, 40),
      `${Math.floor((seed % 47) + 3)}:${pad(seed % 60)}`,
      pick(["mono", "stereo", "transcription"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function filmStill(ctx: CulturalContext, seed: number): TemplateDraft {
  const director = ctx.related.find((e) => e.type === "person");
  return {
    medium: "film_still",
    lines: [
      clip(ctx.anchor.title, 36).toUpperCase(),
      director ? clip(director.title, 32) : `FRAME ${seed % 240}`,
      `${ctx.year}`,
    ],
    entityRefs: refs(ctx, director ? [director.id] : []),
  };
}

function advertisement(ctx: CulturalContext, seed: number): TemplateDraft {
  const product = ctx.related.find((e) => e.type === "product");
  return {
    medium: "advertisement",
    lines: [
      clip(ctx.anchor.title, 40).toUpperCase(),
      product ? clip(product.title, 36) : pick(["LIMITED", "NOW OPEN", "ASK TODAY"], seed),
      pick(["★★★★", "OFFICIAL", "TRUSTED SINCE"], seed),
    ],
    entityRefs: refs(ctx, product ? [product.id] : []),
  };
}

function transcript(ctx: CulturalContext, seed: number): TemplateDraft {
  const judge = pick(["CLERK", "REGISTRY", "SESSION"], seed);
  return {
    medium: "transcript",
    lines: [
      `${judge} TRANSCRIPT`,
      clip(ctx.anchor.title, 42),
      `${ctx.year}-${pad((seed % 11) + 1)}`,
      pick(["sworn", "sealed", "excerpt"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function passport(ctx: CulturalContext, seed: number): TemplateDraft {
  const nation =
    ctx.related.find((e) => e.type === "country")?.title ??
    ctx.world.title.split(/\s+/)[0];
  return {
    medium: "passport",
    lines: [
      nation.toUpperCase(),
      clip(ctx.anchor.title, 38).toUpperCase(),
      `P${pad((seed % 899999) + 100000, 6)}`,
      `${ctx.year - (seed % 35)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function mapArtifact(ctx: CulturalContext, seed: number): TemplateDraft {
  const district = ctx.related.find((e) =>
    ["district", "place", "city"].includes(e.type)
  );
  return {
    medium: "map",
    lines: [
      clip(ctx.anchor.title, 36).toUpperCase(),
      district ? clip(district.title, 32) : "SURVEY",
      `SCALE 1:${pick(["25000", "50000", "100000"], seed)}`,
      `${ctx.year}`,
    ],
    entityRefs: refs(ctx, district ? [district.id] : []),
  };
}

function ticket(ctx: CulturalContext, seed: number): TemplateDraft {
  const venue =
    ctx.related.find((e) => ["building", "place", "city"].includes(e.type))?.title ??
    "MAIN HALL";
  return {
    medium: "ticket",
    lines: [
      "ADMIT ONE",
      clip(ctx.anchor.title, 36).toUpperCase(),
      clip(venue, 28).toUpperCase(),
      `${pad((seed % 23) + 1)}.${pad(ctx.year % 100)} · ${pad((seed % 59) + 1, 2)}:${pad(seed % 60)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function receipt(ctx: CulturalContext, seed: number): TemplateDraft {
  const item = ctx.related.find((e) => e.type === "product");
  return {
    medium: "receipt",
    lines: [
      clip(ctx.anchor.title, 32).toUpperCase(),
      "————————",
      item ? `${clip(item.title, 22)}  ${money(seed)}` : `item  ${money(seed)}`,
      `TOTAL  ${money(seed + 3)}`,
    ],
    entityRefs: refs(ctx, item ? [item.id] : []),
  };
}

function menu(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "menu",
    lines: [
      clip(ctx.anchor.title, 36).toUpperCase(),
      pick(MEALS, seed),
      `${pick(INGREDIENTS, seed)} · ${pick(INGREDIENTS, seed + 2)}`,
      money(seed + 5),
    ],
    entityRefs: refs(ctx),
  };
}

function weather(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "weather",
    lines: [
      `WX / ${clip(ctx.anchor.title, 18).toUpperCase()}`,
      `${10 + (seed % 18)}° · ${pick(CONDITIONS, seed)}`,
      pick(["barometer steady", "pressure falling", "visibility fair"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function letter(ctx: CulturalContext, seed: number): TemplateDraft {
  const to = ctx.related[0]?.title ?? "—";
  return {
    medium: "letter",
    lines: [
      clip(ctx.anchor.title, 32),
      `to ${clip(to, 28)}`,
      `${ctx.year}-${pad((seed % 11) + 1)}`,
      pick(["regards", "urgent", "private"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function diary(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "diary",
    lines: [
      `${pad((seed % 27) + 1)} ${pick(["Jan", "Mar", "Jul", "Oct"], seed)} ${ctx.year}`,
      clip(ctx.anchor.title, 36),
      pick(["rain", "quiet", "crowds", "smoke"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function notebook(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "notebook",
    lines: [
      clip(ctx.anchor.title, 32),
      `p.${(seed % 120) + 1}`,
      pick(["notes", "exercise", "draft"], seed),
      ctx.related[0]?.title ? clip(ctx.related[0].title, 28) : "—",
    ],
    entityRefs: refs(ctx),
  };
}

function textbook(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "textbook",
    lines: [
      clip(ctx.anchor.title, 38).toUpperCase(),
      `ch.${(seed % 18) + 1}`,
      ctx.related[0] ? clip(ctx.related[0].title, 32) : "INTRODUCTION",
      `${ctx.year - (seed % 12)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function recipe(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "recipe",
    lines: [
      clip(ctx.anchor.title, 34),
      pick(INGREDIENTS, seed),
      pick(INGREDIENTS, seed + 1),
      pick(["bake", "simmer", "rest"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function form(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "form",
    lines: [
      `FORM ${pad((seed % 899) + 100, 3)}`,
      clip(ctx.anchor.title, 40).toUpperCase(),
      `${ctx.year}`,
      pick(["filed", "pending", "received"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function poster(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "poster",
    lines: [
      clip(ctx.anchor.title, 40).toUpperCase(),
      ctx.related[0] ? clip(ctx.related[0].title, 32).toUpperCase() : "",
      `${pick(["TONIGHT", "NOW", "OPENING"], seed)}`,
      `${ctx.year}`,
    ].filter(Boolean),
    entityRefs: refs(ctx),
  };
}

function magazine(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "magazine",
    lines: [
      clip(ctx.anchor.title, 36).toUpperCase(),
      `NO.${(seed % 120) + 1}`,
      ctx.related[0] ? clip(ctx.related[0].title, 32) : "FEATURE",
      `${ctx.year}`,
    ],
    entityRefs: refs(ctx),
  };
}

function ballot(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "ballot",
    lines: [
      "OFFICIAL BALLOT",
      clip(ctx.anchor.title, 38),
      ctx.related[0] ? clip(ctx.related[0].title, 32) : "—",
      `SEQ ${pad((seed % 9999) + 1, 4)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function missingPoster(ctx: CulturalContext, seed: number): TemplateDraft {
  const person = ctx.related.find((e) => e.type === "person") ?? ctx.anchor;
  return {
    medium: "missing_poster",
    lines: [
      "HAVE YOU SEEN",
      clip(person.title, 36).toUpperCase(),
      `LAST ${pick(["MARKET", "STATION", "BRIDGE"], seed)}`,
      `CALL ${pad((seed % 899) + 100, 3)}`,
    ],
    entityRefs: refs(ctx, [person.id]),
  };
}

function drawing(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "drawing",
    lines: [
      clip(ctx.anchor.title, 38),
      `sheet ${(seed % 40) + 1}`,
      pick(["pencil", "ink", "chalk"], seed),
      `${ctx.year - (seed % 30)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function schedule(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "schedule",
    lines: [
      clip(ctx.anchor.title, 36).toUpperCase(),
      `${pad((seed % 23) + 7)}:${pad((seed * 3) % 60)}`,
      ctx.related[0] ? clip(ctx.related[0].title, 32) : "SESSION",
      pick(["room A", "hall 2", "wing B"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function broadcast(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "broadcast",
    lines: [
      `${(seed % 900) + 100}.${(seed % 9) + 1} FM`,
      clip(ctx.anchor.title, 40),
      `${pad((seed % 23) + 1)}:${pad(seed % 60)}`,
      pick(["live", "repeat", "bulletin"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function roadSign(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "road_sign",
    lines: [
      clip(ctx.anchor.title, 28).toUpperCase(),
      ctx.related[0] ? clip(ctx.related[0].title, 24).toUpperCase() : "→",
      `${(seed % 40) + 1} km`,
    ],
    entityRefs: refs(ctx),
  };
}

function frequency(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "frequency",
    lines: [
      `${(seed % 900) + 100}.${seed % 10} MHz`,
      clip(ctx.anchor.title, 36),
      pick(["carrier", "beacon", "relay"], seed),
    ],
    entityRefs: refs(ctx),
  };
}

function invoice(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "invoice",
    lines: [
      `INV-${pad((seed % 8999) + 1000, 4)}`,
      clip(ctx.anchor.title, 36),
      `due ${ctx.year}-${pad((seed % 11) + 1)}`,
      `amt ${money(seed + 11)}`,
    ],
    entityRefs: refs(ctx),
  };
}

function shoppingList(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "shopping_list",
    lines: [
      clip(ctx.anchor.title, 32),
      pick(INGREDIENTS, seed),
      pick(INGREDIENTS, seed + 3),
      pick(INGREDIENTS, seed + 5),
    ],
    entityRefs: refs(ctx),
  };
}

function website(ctx: CulturalContext, seed: number): TemplateDraft {
  const slug = ctx.anchor.title.toLowerCase().replace(/[^\w]+/g, "").slice(0, 12);
  return {
    medium: "website",
    lines: [
      `${slug || "index"}.net`,
      clip(ctx.anchor.title, 40),
      `${(seed % 900) + 100} views`,
    ],
    entityRefs: refs(ctx),
  };
}

function qr(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "qr",
    lines: [
      "█▀▀█▀█",
      `ID ${pad((seed % 999999) + 1, 6)}`,
      clip(ctx.anchor.title, 32),
    ],
    entityRefs: refs(ctx),
  };
}

function monument(ctx: CulturalContext, seed: number): TemplateDraft {
  return {
    medium: "monument",
    lines: [
      ctx.anchor.title.toUpperCase(),
      `${ctx.year - (seed % 400)}`,
      clip(ctx.layers[0] ?? ctx.related[0]?.title ?? "IN MEMORY", 44),
    ],
    entityRefs: refs(ctx),
  };
}
