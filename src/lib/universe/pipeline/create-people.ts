import type { UniverseBuilder } from "./builder";
import { excerpt, slugify } from "./builder";

const FAKE_BAND_PREFIXES = ["The", "DJ", "Saint", "Ghost"];
const FAKE_BAND_SUFFIXES = ["Mirrors", "Static", "Orphans", "Cartographers", "Sleepers"];

/** 2. Создать людей — знаменитости, соперники, музыканты, авторы. */
export function createPeople(b: UniverseBuilder): void {
  const { world } = b;

  for (const p of world.famousPeople) {
    const id = b.make(`person/${slugify(p.name)}`, "person", p.name, p.bio, {
      role: p.role,
    });
    b.trackPerson(id);
    b.relate("world", id, "known for", "citizen of");
    b.relate(id, "city/capital", "lives in", "home to");

    const rivalId = b.make(
      `person/rival-${slugify(p.name)}`,
      "person",
      `The ${p.role} Who Opposes ${p.name.split(" ")[0]}`,
      `Public enemy or necessary counterweight. ${excerpt(p.bio, 100)}`,
      { role: "Rival" }
    );
    b.trackPerson(rivalId);

    const fixerId = b.make(
      `person/fixer-${slugify(p.name)}`,
      "person",
      `The Fixer (${p.name.split(" ")[0]}'s Circle)`,
      excerpt(world.government, 120),
      { role: "Operative" }
    );
    b.trackPerson(fixerId);
  }

  world.books.forEach((book, i) => {
    const known = b.peopleIds.find((pid) =>
      b.entities[pid]?.title
        .toLowerCase()
        .includes(book.author.toLowerCase().split(" ")[0])
    );
    if (!known) {
      const id = b.make(
        `person/author-${i}`,
        "person",
        book.author,
        excerpt(book.synopsis, 120),
        { role: "Author" }
      );
      b.trackPerson(id);
      b.relate(id, "city/cultural", "lives in", "home to");
    }
  });

  for (let i = 0; i < 6; i++) {
    const name = `${FAKE_BAND_PREFIXES[i % FAKE_BAND_PREFIXES.length]} ${FAKE_BAND_SUFFIXES[i % FAKE_BAND_SUFFIXES.length]}`;
    const id = b.make(
      `person/musician-fake-${i}`,
      "person",
      name,
      `A musician who may never have existed. ${excerpt(world.culture, 90)}`,
      { role: "Musician (disputed)" }
    );
    b.trackPerson(id);
  }
}
