import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "./types";
import {
  addEntity,
  entityExists,
  excerpt,
  linkEntities,
  slugify,
} from "./graph-mutations";

function slugFromId(id: string): string {
  return id.split("/").pop() ?? id;
}

export function seedSimulation(graph: EntityGraph, world: WorldPreview): void {
  const religionId = "religion/primary";
  if (!entityExists(graph, religionId)) {
    addEntity(graph,
      religionId,
      "religion",
      "Dominant Faith",
      excerpt(world.culture, 200),
      { reach: "Nationwide" }
    );
    linkEntities(graph, graph.rootId, religionId, "shaped by", "defines");
    linkEntities(graph, "city/cultural", religionId, "practices", "center of");
  }

  const sportId = "sport/season";
  if (!entityExists(graph, sportId)) {
    addEntity(graph,
      sportId,
      "sport",
      "National Championship Season",
      excerpt(world.culture, 160),
      { status: "In progress" }
    );
    linkEntities(graph, "city/capital", sportId, "hosts", "played in");
  }

  const discoveryId = "discovery/latest";
  if (!entityExists(graph, discoveryId)) {
    addEntity(graph,
      discoveryId,
      "discovery",
      "Latest Scientific Breakthrough",
      excerpt(world.technology, 180),
      { field: "Research" }
    );
    linkEntities(graph, "system/technology", discoveryId, "announced", "breakthrough in");
  }

  const electionId = "election/national";
  if (!entityExists(graph, electionId)) {
    addEntity(graph,
      electionId,
      "election",
      `National Election ${world.year}`,
      excerpt(world.government, 180),
      { year: String(world.year) }
    );
    linkEntities(graph, "system/government", electionId, "heading toward", "defines");
  }

  const conflictId = "conflict/border";
  if (!entityExists(graph, conflictId)) {
    addEntity(graph,
      conflictId,
      "conflict",
      "Border Tensions Escalate",
      excerpt(world.headlines[0]?.summary ?? world.government, 160),
      { status: "Active" }
    );
    linkEntities(graph, "country/primary", conflictId, "affected by", "center of");
  }

  world.famousPeople.forEach((p, i) => {
    const personId = `person/${slugify(p.name)}`;
    if (graph.entities[personId]) {
      expandPersonChain(graph, world, personId, i);
    }
  });

  world.books.forEach((b, i) => {
    expandBookChain(graph, world, `book/${i}`, i);
  });
}

export function expandFromEntity(
  graph: EntityGraph,
  world: WorldPreview,
  entityId: string,
  pulse: number
): void {
  const entity = graph.entities[entityId];
  if (!entity) return;

  switch (entity.type) {
    case "person":
      expandPersonChain(graph, world, entityId, pulse);
      break;
    case "book":
      expandBookChain(graph, world, entityId, pulse);
      break;
    case "movie":
      expandMovieChain(graph, world, entityId, pulse);
      break;
    case "company":
      expandCompanyChain(graph, world, entityId, pulse);
      break;
    case "scandal":
      expandScandalChain(graph, world, entityId, pulse);
      break;
    case "party":
      expandPartyChain(graph, world, entityId);
      break;
    case "election":
      expandElectionChain(graph, world, entityId, pulse);
      break;
    case "country":
      expandCountryChain(graph, entityId, pulse);
      break;
    case "advertisement":
      expandAdChain(graph, entityId, pulse);
      break;
    default:
      break;
  }

  spawnPulseEntity(graph, world, entityId, pulse);
}

function expandPersonChain(
  graph: EntityGraph,
  world: WorldPreview,
  personId: string,
  index: number
): void {
  const person = graph.entities[personId];
  if (!person) return;
  const slug = slugFromId(personId);

  const partyId = `party/${slug}`;
  if (!entityExists(graph, partyId)) {
    addEntity(graph,
      partyId,
      "party",
      `${person.title.split(" ")[0]} Coalition`,
      `Political movement aligned with ${person.title}'s vision. ${excerpt(world.government, 100)}`,
      { leader: person.title }
    );
    linkEntities(graph, personId, partyId, "leads", "led by");
  }

  const electionId = `election/${slug}`;
  if (!entityExists(graph, electionId)) {
    addEntity(graph,
      electionId,
      "election",
      `Election: ${person.title}`,
      `Campaign season intensifies as ${person.title} consolidates support. ${excerpt(world.government, 90)}`,
      { status: "Ongoing" }
    );
    linkEntities(graph, partyId, electionId, "contesting", "involves");
    linkEntities(graph, personId, electionId, "running in", "features");
  }

  const scandalIdx = index % Math.max(world.headlines.length, 1);
  const scandalId = `scandal/${scandalIdx}`;
  if (graph.entities[scandalId]) {
    linkEntities(graph, personId, scandalId, "embroiled in", "implicates");
  }

  const companyId = `company/${index % 3}`;
  if (graph.entities[companyId]) {
    linkEntities(graph, personId, companyId, "linked to", "connected to");
  }

  const bookId = `book/${index % Math.max(world.books.length, 1)}`;
  if (graph.entities[bookId]) {
    const autobiographyId = `book/autobiography-${slug}`;
    if (!entityExists(graph, autobiographyId)) {
      addEntity(graph,
        autobiographyId,
        "book",
        `The Life of ${person.title}`,
        `Autobiography tracing ${person.title}'s rise. ${excerpt(person.summary, 120)}`,
        { author: person.title }
      );
      linkEntities(graph, personId, autobiographyId, "authored", "written by");
    }
    linkEntities(graph, personId, bookId, "quoted in", "references");
  }
}

function expandBookChain(
  graph: EntityGraph,
  world: WorldPreview,
  bookId: string,
  index: number
): void {
  const book = graph.entities[bookId];
  if (!book) return;
  const slug = slugFromId(bookId);

  const adaptationId = `movie/adaptation-${slug}`;
  if (!entityExists(graph, adaptationId)) {
    addEntity(graph,
      adaptationId,
      "movie",
      `Film: ${book.title}`,
      `Major adaptation now in theaters. ${excerpt(book.summary, 120)}`,
      { format: "Feature Film" }
    );
    linkEntities(graph, bookId, adaptationId, "adapted as", "based on");
  }

  const personId = `person/${slugify(world.famousPeople[index % world.famousPeople.length]?.name ?? "star")}`;
  if (graph.entities[personId]) {
    linkEntities(graph, adaptationId, personId, "stars", "lead role in");
    const interviewId = `news/interview-${slugFromId(personId)}`;
    if (!entityExists(graph, interviewId)) {
      addEntity(graph,
        interviewId,
        "news",
        `Interview: ${graph.entities[personId].title} on the adaptation`,
        `Trending conversation about the film of ${book.title}.`,
        { trending: "Now" }
      );
      linkEntities(graph, personId, interviewId, "featured in", "stars in");
    }
  }

  const eventId = `event/${index % Math.max(world.timeline.length, 1)}`;
  if (graph.entities[eventId]) {
    linkEntities(graph, bookId, eventId, "documents", "inspired by");
  }
}

function expandMovieChain(
  graph: EntityGraph,
  world: WorldPreview,
  movieId: string,
  index: number
): void {
  const studioId = `studio/${index % Math.max(world.movies.length, 1)}`;
  if (graph.entities[studioId]) {
    linkEntities(graph, movieId, studioId, "produced by", "released");
  }
  const adId = `advertisement/${index % Math.max(world.advertisements.length, 1)}`;
  if (graph.entities[adId]) {
    linkEntities(graph, movieId, adId, "promoted via", "features");
  }
}

function expandCompanyChain(
  graph: EntityGraph,
  world: WorldPreview,
  companyId: string,
  index: number
): void {
  const personId = `person/${slugify(world.famousPeople[index % world.famousPeople.length]?.name ?? "star")}`;
  if (graph.entities[personId]) {
    const ceoId = `person/ceo-${slugFromId(companyId)}`;
    if (!entityExists(graph, ceoId)) {
      addEntity(graph,
        ceoId,
        "person",
        `CEO of ${graph.entities[companyId].title}`,
        `Executive leading ${graph.entities[companyId].title}. ${excerpt(world.economy, 100)}`,
        { role: "CEO" }
      );
      linkEntities(graph, companyId, ceoId, "led by", "runs");
    }
  }
  const productId = `product/${index % Math.max(world.advertisements.length, 1)}`;
  if (graph.entities[productId]) {
    linkEntities(graph, companyId, productId, "launched", "made by");
  }
  linkEntities(graph, companyId, "country/primary", "dominates", "home market of");
}

function expandScandalChain(
  graph: EntityGraph,
  _world: WorldPreview,
  scandalId: string,
  index: number
): void {
  const companyId = `company/${index % 3}`;
  if (graph.entities[companyId]) {
    linkEntities(graph, scandalId, companyId, "involves", "embroiled in");
  }
  linkEntities(graph, scandalId, "conflict/border", "escalated to", "linked to");
}

function expandPartyChain(
  graph: EntityGraph,
  _world: WorldPreview,
  partyId: string
): void {
  linkEntities(graph, partyId, "election/national", "contesting", "includes");
}

function expandElectionChain(
  graph: EntityGraph,
  _world: WorldPreview,
  electionId: string,
  index: number
): void {
  const scandalId = `scandal/${index % 3}`;
  if (graph.entities[scandalId]) {
    linkEntities(graph, electionId, scandalId, "shaken by", "affects");
  }
}

function expandCountryChain(
  graph: EntityGraph,
  _entityId: string,
  pulse: number
): void {
  linkEntities(graph, "country/primary", "conflict/border", "gripped by", "raging in");
  linkEntities(graph, "country/primary", `city/${["capital", "industrial", "cultural", "tech", "coastal"][pulse % 5]}`, "contains", "in");
}

function expandAdChain(graph: EntityGraph, adId: string, index: number): void {
  const brandProduct = `product/${index % 3}`;
  if (graph.entities[brandProduct]) {
    linkEntities(graph, adId, brandProduct, "promotes", "advertised in");
  }
  linkEntities(graph, adId, "country/primary", "airing in", "market for");
}

function spawnPulseEntity(
  graph: EntityGraph,
  world: WorldPreview,
  sourceId: string,
  pulse: number
): void {
  const pulseId = `pulse/${sourceId}/${pulse}`;
  if (entityExists(graph, pulseId)) return;

  const templates = [
    { type: "news" as const, title: "Markets react overnight", body: world.economy },
    { type: "song" as const, title: "Song climbing the charts", body: world.culture },
    { type: "discovery" as const, title: "Lab announces breakthrough", body: world.technology },
    { type: "sport" as const, title: "Championship upset", body: world.culture },
    { type: "meme" as const, title: "New meme spreading", body: world.memes[0]?.description ?? world.internet },
  ];

  const t = templates[pulse % templates.length];
  addEntity(graph, pulseId, t.type, t.title, excerpt(t.body, 140), { live: "Now" });
  linkEntities(graph, sourceId, pulseId, "sparked", "unfolding from");
  linkEntities(graph, pulseId, sourceId, "unfolding from", "sparked");
}

export function ensureConnections(
  graph: EntityGraph,
  entityId: string,
  pulse: number,
  minimum = 12
): void {
  const entity = graph.entities[entityId];
  if (!entity) return;

  const pool = Object.values(graph.entities).filter((e) => e.id !== entityId);
  if (!pool.length) return;

  let i = 0;
  while (entity.related.length < minimum && i < pool.length * 2) {
    const candidate = pool[(pulse + i) % pool.length];
    if (!entity.related.some((r) => r.id === candidate.id)) {
      linkEntities(graph, entityId, candidate.id, "connected to", "linked to");
    }
    i++;
  }
}
