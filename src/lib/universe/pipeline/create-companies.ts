import type { UniverseBuilder } from "./builder";
import { excerpt, paragraphs } from "./builder";

const CULT_SUFFIXES = ["of the Veil", "of the Last Signal", "of the Broken Sun", "of the Deep Archive"];
const UNDERGROUND_NAMES = [
  "The Cellar Parliament",
  "Ink Syndicate",
  "The Unlicensed Choir",
  "Bricklight Assembly",
  "The Offline Covenant",
];
const FASHION_LABELS = ["Chromatic Mourning", "Post-State Tailoring", "Ruin Formal", "Voltage Silk"];

/** 3. Создать компании — корпорации, партии, продукты, студии. */
export function createCompanies(b: UniverseBuilder): void {
  const { world } = b;

  const economyParas = paragraphs(world.economy);
  economyParas.slice(0, 5).forEach((para, i) => {
    const title =
      para.split(/[.!?]/)[0]?.trim().slice(0, 50) || `Sector Consortium ${i + 1}`;
    const id = b.make(`company/${i}`, "company", title, para, { sector: "Economic" });
    b.trackCompany(id);
    b.relate("system/economy", id, "includes", "regulated by");
    b.relate("city/industrial", id, "hosts", "based in");
  });

  CULT_SUFFIXES.forEach((suffix, i) => {
    const id = b.make(
      `religion/cult-${i}`,
      "religion",
      `The Order ${suffix}`,
      `Not quite faith, not quite crime. ${excerpt(world.culture, 120)}`,
      { reach: "Hidden" }
    );
    b.trackCompany(id);
    b.relate("city/cultural", id, "tolerates", "gathers in");
  });

  UNDERGROUND_NAMES.forEach((name, i) => {
    const id = b.make(
      `party/underground-${i}`,
      "party",
      name,
      `No manifesto you can quote. ${excerpt(world.internet, 100)}`,
      { status: "Unregistered" }
    );
    b.trackCompany(id);
    b.relate("city/industrial", id, "operates from", "born in");
  });

  world.books.forEach((book, i) => {
    const pubId = b.make(
      `publisher/${i}`,
      "publisher",
      `${book.author.split(" ")[0]} Press`,
      excerpt(book.synopsis, 100)
    );
    b.trackCompany(pubId);
  });

  world.movies.forEach((movie, i) => {
    const studioId = b.make(
      `studio/${i}`,
      "studio",
      `${movie.title.split(" ")[0]} Studios`,
      excerpt(movie.synopsis, 100)
    );
    b.trackCompany(studioId);
  });

  world.advertisements.forEach((ad, i) => {
    const adId = b.make(`advertisement/${i}`, "advertisement", ad.title, ad.copy, {
      medium: "Mass",
    });
    b.trackCompany(adId);
    b.relate("system/economy", adId, "markets via", "commercial arm of");

    const productId = b.make(`product/${i}`, "product", ad.title, ad.copy);
    b.trackCompany(productId);
    b.relate(adId, productId, "promotes", "promoted in");
  });

  FASHION_LABELS.forEach((label, i) => {
    const id = b.make(
      `product/fashion-${i}`,
      "product",
      label,
      `A look that spread faster than policy. ${excerpt(world.culture, 90)}`,
      { category: "Fashion" }
    );
    b.trackCompany(id);
    b.relate("city/cultural", id, "debuts in", "defines");
  });

  b.make(
    "religion/primary",
    "religion",
    "Dominant Faith",
    excerpt(world.culture, 200),
    { reach: "Nationwide" }
  );
  b.trackCompany("religion/primary");
}
