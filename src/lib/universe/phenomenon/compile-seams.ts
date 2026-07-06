import type { EntityGraph } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import type { Seam } from "./seam-state";

/**
 * Seams are compiled once from what exists.
 * They surface rarely — reality mostly agrees with itself.
 */
export function compileSeams(
  world: WorldPreview,
  graph: EntityGraph,
  memory: CivilizationMemory,
  seed: number
): Seam[] {
  const seams: Seam[] = [];
  const pad = (n: number) => String(n).padStart(4, "0");

  const city =
    graph.entities["city/capital"] ??
    Object.values(graph.entities).find((e) => e.type === "city");
  const extinct = Object.values(graph.entities).find(
    (e) => e.type === "country" && e.id.includes("extinct")
  );
  const primary = graph.entities["country/primary"];
  const person = Object.values(graph.entities).find((e) => e.type === "person");
  const museum = Object.values(graph.entities).find((e) => e.type === "museum");
  const deadLang = memory.cultural.find(
    (n) =>
      n.title.toLowerCase().includes("language") ||
      n.fragment.toLowerCase().includes("tongue") ||
      n.title.toLowerCase().includes("script")
  );
  const ocean = memory.geological.find((n) =>
    n.title.toLowerCase().includes("sea")
  );
  const ruin = Object.values(graph.entities).find(
    (e) => e.type === "place" && e.id.includes("ruin")
  );

  if (city && extinct) {
    seams.push({
      id: "seam/city-ticket",
      ghost: {
        id: `seam/ticket/${city.id}`,
        kind: "ticket",
        lines: [
          `TKT ${pad((seed % 8999) + 1000)}`,
          extinct.title.slice(0, 22).toUpperCase(),
          "PLATFORM 3",
          `${12}.${String(world.year - 2).slice(-2)}`,
        ],
      },
      anchorIds: [city.id],
    });
  }

  if (primary && extinct) {
    seams.push({
      id: "seam/weather-country",
      ghost: {
        id: `seam/wx/${extinct.id}`,
        kind: "weather",
        lines: [
          `WX / ${extinct.title.slice(0, 14).toUpperCase()}`,
          `${10 + (seed % 8)}° · wind SE`,
          "visibility good",
        ],
      },
      anchorIds: [primary.id, extinct.id],
    });
  }

  if (person && museum) {
    seams.push({
      id: "seam/museum-person",
      ghost: {
        id: `seam/photo/${person.id}`,
        kind: "photograph",
        lines: [
          "[ gelatin silver ]",
          person.title.slice(0, 28),
          `${world.year - 4}`,
          museum.title.slice(0, 22),
        ],
      },
      anchorIds: [museum.id, person.id],
    });
  }

  if (deadLang) {
    seams.push({
      id: "seam/language-rhyme",
      ghost: {
        id: `seam/rhyme/${deadLang.id}`,
        kind: "drawing",
        lines: [
          "— ring around",
          `— ${deadLang.title.toLowerCase().slice(0, 18)}`,
          "— ashes fall",
          "—",
        ],
      },
      anchorIds: [],
    });
  }

  if (city && ocean) {
    seams.push({
      id: "seam/map-split",
      ghost: {
        id: "seam/sign/b",
        kind: "road_sign",
        lines: [
          `${ocean.title.slice(0, 12).toUpperCase()} —`,
          `→ ${22 + (seed % 15)} km`,
        ],
      },
      anchorIds: [city.id],
    });
  }

  if (ruin) {
    seams.push({
      id: "seam/monument-shadow",
      ghost: {
        id: "seam/sat/monument",
        kind: "photograph",
        lines: [
          "[ satellite ]",
          ruin.title.slice(0, 28),
          `${world.year - 1}-08-14`,
          "shadow intact",
        ],
      },
      anchorIds: [ruin.id],
    });
  }

  return seams;
}
