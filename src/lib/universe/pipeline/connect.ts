import { linkEntities } from "@/lib/entity-graph/graph-mutations";
import type { EntityGraph } from "@/lib/entity-graph/types";
import type { UniverseBuilder } from "./builder";

/** 5. Связать — люди ↔ компании ↔ события ↔ мир. */
export function connect(b: UniverseBuilder): EntityGraph {
  const graph = b.buildGraph();
  const { entities } = graph;
  const worldId = "world";

  for (const [fromId, toId, fromLabel, toLabel] of b.pendingLinks) {
    if (!entities[fromId] || !entities[toId]) continue;
    if (!entities[fromId].related.some((r) => r.id === toId)) {
      entities[fromId].related.push({ id: toId, label: fromLabel });
    }
    if (!entities[toId].related.some((r) => r.id === fromId)) {
      entities[toId].related.push({ id: fromId, label: toLabel });
    }
  }

  linkPeopleToEvents(b, graph);
  linkPeopleToCompanies(b, graph);
  linkCompaniesToEvents(b, graph);
  linkEventsToPlaces(graph);
  weaveCivilization(graph);

  for (const entity of Object.values(entities)) {
    if (entity.related.length === 0) {
      entity.related.push({ id: worldId, label: "connected to" });
      entities[worldId].related.push({ id: entity.id, label: "includes" });
    }
  }

  return graph;
}

function linkPeopleToEvents(b: UniverseBuilder, graph: EntityGraph): void {
  const { entities } = graph;
  const { world } = b;

  const corePeople = b.peopleIds.filter(
    (id) =>
      id.startsWith("person/") &&
      !id.includes("rival") &&
      !id.includes("fixer") &&
      !id.includes("ceo") &&
      !id.includes("musician") &&
      !id.includes("author")
  );

  corePeople.forEach((personId, i) => {
    const person = entities[personId];
    if (!person) return;

    const slug = personId.replace("person/", "");
    const rivalId = `person/rival-${slug}`;
    const fixerId = `person/fixer-${slug}`;

    if (entities[rivalId]) {
      linkEntities(graph, personId, rivalId, "opposes", "opposes");
    }
    if (entities[fixerId]) {
      linkEntities(graph, personId, fixerId, "employs", "serves");
    }

    const newsId = `news/${i % Math.max(world.headlines.length, 1)}`;
    if (entities[newsId]) {
      linkEntities(graph, personId, newsId, "featured in", "mentions");
      linkEntities(graph, newsId, personId, "mentions", "featured in");
    }

    const scandalId = `scandal/${i % Math.max(world.headlines.length, 1)}`;
    if (entities[scandalId]) {
      linkEntities(graph, personId, scandalId, "embroiled in", "implicates");
    }

    if (entities["book/0"]) linkEntities(graph, personId, "book/0", "reads", "read by");
    if (entities["movie/0"]) linkEntities(graph, personId, "movie/0", "watches", "watched by");

    const interviewId = `interview/${slug}`;
    if (!entities[interviewId]) {
      entities[interviewId] = {
        id: interviewId,
        type: "news",
        title: `Interview: ${person.title}`,
        summary: person.summary.slice(0, 160),
        attributes: {},
        related: [],
      };
      b.trackEvent(interviewId);
    }
    linkEntities(graph, personId, interviewId, "spoke in", "given by");
  });

  world.books.forEach((book, i) => {
    const bookId = `book/${i}`;
    const pubId = `publisher/${i}`;
    if (entities[bookId] && entities[pubId]) {
      linkEntities(graph, bookId, pubId, "published by", "published");
    }
    const author = b.peopleIds.find((pid) =>
      entities[pid]?.title.toLowerCase().includes(book.author.toLowerCase().split(" ")[0])
    );
    if (author && entities[bookId]) {
      linkEntities(graph, author, bookId, "wrote", "written by");
    }
  });

  world.movies.forEach((_, i) => {
    const movieId = `movie/${i}`;
    const studioId = `studio/${i}`;
    if (entities[movieId] && entities[studioId]) {
      linkEntities(graph, movieId, studioId, "produced by", "produced");
    }
    const personId = corePeople[i % Math.max(corePeople.length, 1)];
    if (personId && entities[movieId]) {
      linkEntities(graph, personId, movieId, "starred in", "features");
    }
  });

  for (let i = 0; i < 6; i++) {
    const musicianId = `person/musician-fake-${i}`;
    const songId = `song/fake-${i}`;
    if (entities[musicianId] && entities[songId]) {
      linkEntities(graph, musicianId, songId, "performs", "attributed to");
      linkEntities(graph, songId, "system/internet", "viral on", "amplifies");
    }
  }
}

function linkPeopleToCompanies(b: UniverseBuilder, graph: EntityGraph): void {
  const companies = b.companyIds.filter((id) => id.startsWith("company/"));
  const corePeople = b.peopleIds.filter((id) => !id.includes("ceo"));

  companies.forEach((companyId, i) => {
    const company = graph.entities[companyId];
    if (!company) return;

    const ceoId = `person/ceo-${companyId.split("/")[1]}`;
    if (!graph.entities[ceoId]) {
      graph.entities[ceoId] = {
        id: ceoId,
        type: "person",
        title: `CEO of ${company.title}`,
        summary: company.summary.slice(0, 120),
        attributes: { role: "CEO" },
        related: [],
      };
      b.peopleIds.push(ceoId);
    }
    linkEntities(graph, companyId, ceoId, "led by", "runs");

    const personId = corePeople[i % Math.max(corePeople.length, 1)];
    if (personId) {
      linkEntities(graph, personId, companyId, "linked to", "connected to");
    }
  });

  b.companyIds.forEach((id, i) => {
    const adId = `advertisement/${i}`;
    const productId = `product/${i}`;
    if (graph.entities[adId] && graph.entities[id]) {
      linkEntities(graph, id, adId, "advertises", "campaign by");
    }
    if (graph.entities[productId] && id.startsWith("company/") && graph.entities[id]) {
      linkEntities(graph, id, productId, "launched", "made by");
    }
  });

  linkEntities(graph, "religion/primary", "world", "defines", "shaped by");
  linkEntities(graph, "religion/primary", "city/cultural", "practices", "center of");
}

function linkCompaniesToEvents(b: UniverseBuilder, graph: EntityGraph): void {
  const scandals = b.eventIds.filter((id) => id.startsWith("scandal/"));
  const companies = b.companyIds.filter((id) => id.startsWith("company/"));

  scandals.forEach((scandalId, i) => {
    const company = companies[i % Math.max(companies.length, 1)];
    if (company && graph.entities[company]) {
      linkEntities(graph, scandalId, company, "involves", "embroiled in");
    }
    if (graph.entities["conflict/border"]) {
      linkEntities(graph, scandalId, "conflict/border", "escalated to", "linked to");
    }
    const conspiracyId = `event/conspiracy-${i % 5}`;
    if (graph.entities[conspiracyId]) {
      linkEntities(graph, scandalId, conspiracyId, "feeds", "absorbs");
    }
  });

  if (graph.entities["discovery/latest"] && graph.entities["place/station-0"]) {
    linkEntities(graph, "discovery/latest", "place/station-0", "linked to", "houses");
  }

  b.world.timeline.forEach((_, i) => {
    const eventId = `event/${i}`;
    const forgottenId = `event/forgotten-${i}`;
    if (graph.entities[eventId] && graph.entities[forgottenId]) {
      linkEntities(graph, eventId, forgottenId, "obscures", "reinterpreted as");
    }
    const bookId = `book/${i % Math.max(b.world.books.length, 1)}`;
    if (graph.entities[bookId] && graph.entities[eventId]) {
      linkEntities(graph, bookId, eventId, "references", "documented in");
    }
  });
}

function linkEventsToPlaces(graph: EntityGraph): void {
  if (graph.entities["conflict/border"] && graph.entities["country/extinct-0"]) {
    linkEntities(graph, "conflict/border", "country/extinct-0", "echoes", "foreshadowed");
  }
  if (graph.entities["election/national"] && graph.entities["city/capital"]) {
    linkEntities(graph, "election/national", "city/capital", "decided in", "hosts");
  }
}

function weaveCivilization(graph: EntityGraph): void {
  const all = Object.values(graph.entities).filter((e) => e.type !== "world");
  const people = all.filter((e) => e.type === "person");
  const places = all.filter(
    (e) =>
      e.type === "city" ||
      e.type === "district" ||
      e.type === "place" ||
      e.type === "country"
  );
  const orgs = all.filter((e) =>
    ["company", "party", "studio", "religion", "publisher", "product"].includes(e.type)
  );
  const events = all.filter((e) =>
    [
      "event",
      "news",
      "scandal",
      "conflict",
      "election",
      "discovery",
      "meme",
      "song",
      "book",
      "movie",
    ].includes(e.type)
  );

  for (const entity of all) {
    const need = Math.max(0, 6 - entity.related.length);
    for (let i = 0; i < need; i++) {
      const pools = [people, places, orgs, events, all];
      const pool = pools[(hash(entity.id) + i) % pools.length];
      if (!pool.length) continue;
      const other = pool[(hash(entity.id + String(i)) + i) % pool.length];
      if (other.id === entity.id) continue;
      if (entity.related.some((r) => r.id === other.id)) continue;
      linkEntities(graph, entity.id, other.id, "entangled with", "entangled with");
    }
  }
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
