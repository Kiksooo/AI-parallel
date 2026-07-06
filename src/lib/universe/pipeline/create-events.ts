import type { UniverseBuilder } from "./builder";
import { excerpt } from "./builder";

const CONSPIRACY_TITLES = [
  "The Quiet Ministry",
  "Project Second Dawn",
  "The Ledger They Deny",
  "The Hollow Vote",
  "Operation Glass Orchard",
];
const MATH_THEORIES = [
  "Paraconsistent Cartography",
  "The Zero-Year Proof",
  "Negative Topology",
  "The Borrowed Axiom",
];

/** 4. Создать события — войны, скандалы, открытия, культура, погода. */
export function createEvents(b: UniverseBuilder): void {
  const { world } = b;

  b.make(
    "conflict/border",
    "conflict",
    "Border Tensions Escalate",
    excerpt(world.headlines[0]?.summary ?? world.government, 160),
    { status: "Active" }
  );
  b.trackEvent("conflict/border");
  b.relate("country/primary", "conflict/border", "affected by", "center of");

  b.make(
    "election/national",
    "election",
    `National Election ${world.year}`,
    excerpt(world.government, 180),
    { year: String(world.year) }
  );
  b.trackEvent("election/national");
  b.relate("system/government", "election/national", "heading toward", "defines");

  b.make(
    "discovery/latest",
    "discovery",
    "Latest Scientific Breakthrough",
    excerpt(world.technology, 180),
    { field: "Research" }
  );
  b.trackEvent("discovery/latest");
  b.relate("system/technology", "discovery/latest", "announced", "breakthrough in");

  b.make(
    "sport/season",
    "sport",
    "National Championship Season",
    excerpt(world.culture, 160),
    { status: "In progress" }
  );
  b.trackEvent("sport/season");
  b.relate("city/capital", "sport/season", "hosts", "played in");

  const weatherFronts = ["Ash Front", "Glass Rain", "The Long Humidity", "Borrowed Wind"];
  weatherFronts.forEach((name, i) => {
    const id = b.make(`event/weather-${i}`, "event", name, excerpt(world.dailyLife, 130), {
      type: "Weather",
    });
    b.trackEvent(id);
    b.relate("city/coastal", id, "hits", "forms over");
  });

  CONSPIRACY_TITLES.forEach((title, i) => {
    const id = b.make(
      `event/conspiracy-${i}`,
      "event",
      title,
      `Maybe folklore. Maybe testimony. ${excerpt(world.government, 100)}`,
      { status: "Unverified" }
    );
    b.trackEvent(id);
    b.relate("system/government", id, "denies", "implicates");
  });

  MATH_THEORIES.forEach((title, i) => {
    const id = b.make(
      `discovery/math-${i}`,
      "discovery",
      title,
      `A framework polite journals refuse to print. ${excerpt(world.technology, 110)}`,
      { field: "Forbidden science" }
    );
    b.trackEvent(id);
    b.relate("city/tech", id, "debated in", "emerged from");
  });

  world.timeline.forEach((t, i) => {
    const id = b.make(`event/${i}`, "event", t.year, t.event, { era: t.year });
    b.trackEvent(id);
    b.relate("world", id, "shaped by", "defined");

    const forgottenId = b.make(
      `event/forgotten-${i}`,
      "event",
      `The ${t.year} Incident`,
      `${t.event} — or that's what they teach. ${excerpt(world.overview, 80)}`,
      { era: t.year }
    );
    b.trackEvent(forgottenId);
  });

  world.headlines.forEach((h, i) => {
    const newsId = b.make(`news/${i}`, "news", h.title, h.summary);
    b.trackEvent(newsId);
    b.relate("world", newsId, "reported in", "concerns");

    const scandalId = b.make(
      `scandal/${i}`,
      "scandal",
      `Fallout: ${h.title}`,
      excerpt(h.summary, 140)
    );
    b.trackEvent(scandalId);
    b.relate(newsId, scandalId, "sparked", "stemmed from");
  });

  world.books.forEach((book, i) => {
    const id = b.make(`book/${i}`, "book", book.title, book.synopsis, { author: book.author });
    b.trackEvent(id);
    b.relate("system/culture", id, "shaped by", "influences");
  });

  world.movies.forEach((m, i) => {
    const id = b.make(`movie/${i}`, "movie", m.title, m.synopsis, { format: m.format });
    b.trackEvent(id);
    b.relate("system/culture", id, "broadcast in", "reflects");

    const reviewId = b.make(
      `review/movie-${i}`,
      "review",
      `Review: ${m.title}`,
      excerpt(m.synopsis, 140)
    );
    b.trackEvent(reviewId);
    b.relate(id, reviewId, "reviewed in", "reviews");
  });

  world.memes.forEach((m, i) => {
    const id = b.make(`meme/${i}`, "meme", m.title, m.description);
    b.trackEvent(id);
    b.relate("system/internet", id, "circulates on", "transmitted via");

    const viralId = b.make(`meme/viral-${i}`, "meme", m.title, m.description, {
      reach: "Everywhere",
    });
    b.trackEvent(viralId);
  });

  for (let i = 0; i < 6; i++) {
    const musician = b.entities[`person/musician-fake-${i}`];
    if (!musician) continue;
    const songId = b.make(
      `song/fake-${i}`,
      "song",
      `Track: ${musician.title}`,
      excerpt(world.memes[i % world.memes.length]?.description ?? world.culture, 120),
      { chart: "Unverified" }
    );
    b.trackEvent(songId);
    b.relate(`person/musician-fake-${i}`, songId, "performs", "attributed to");
  }
}
