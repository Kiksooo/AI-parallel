import type { EntityType } from "@/lib/entity-graph/types";
import type { UniverseBuilder } from "./builder";
import { excerpt } from "./builder";

const EXTINCT_NAMES = ["Aurelia", "Kharos", "The Meridian Republic", "North Calyx", "Ossuary"];
const STATION_NAMES = ["Kestrel", "Mnemosyne", "Ashfall", "Pilgrim", "Null Harbor"];

/** 1. Создать мир — места, системы, география. Без людей и интриг. */
export function createWorld(b: UniverseBuilder): void {
  const { world } = b;
  const worldId = "world";

  b.make(worldId, "world", world.title, world.overview, {
    tagline: world.tagline,
    year: String(world.year),
    premise: world.premise,
  });

  const systems: [string, EntityType, string, string][] = [
    ["system/government", "system", "Government", world.government],
    ["system/economy", "system", "Economy", world.economy],
    ["system/culture", "system", "Culture", world.culture],
    ["system/technology", "system", "Technology", world.technology],
    ["system/daily-life", "system", "Daily Life", world.dailyLife],
    ["system/internet", "network", "The Network", world.internet],
  ];

  for (const [id, type, title, body] of systems) {
    b.make(id, type, title, body);
    b.relate(worldId, id, "governed by", "part of");
  }

  const countryId = b.make(
    "country/primary",
    "country",
    world.title,
    excerpt(world.overview, 200),
    { status: "Sovereign state" }
  );
  b.trackPlace(countryId);
  b.relate(worldId, countryId, "contains", "within");

  EXTINCT_NAMES.forEach((name, i) => {
    const era =
      world.timeline[i % world.timeline.length]?.year ??
      `${world.year - 200 - i * 40}`;
    const id = b.make(
      `country/extinct-${i}`,
      "country",
      name,
      `A nation remembered only in ruins. ${excerpt(world.overview, 90)} Fell circa ${era}.`,
      { status: "Extinct", era }
    );
    b.trackPlace(id);
    b.relate(worldId, id, "remembers", "haunts");
    b.relate(countryId, id, "succeeded", "preceded");
  });

  const cityDefs = [
    { id: "city/capital", name: "Capital", body: world.government, district: "seat-of-power" },
    { id: "city/industrial", name: "Industrial City", body: world.economy, district: "factory-quarter" },
    { id: "city/cultural", name: "Cultural City", body: world.culture, district: "old-quarter" },
    { id: "city/tech", name: "Tech City", body: world.technology, district: "innovation-hub" },
    { id: "city/coastal", name: "Coastal City", body: world.dailyLife, district: "harbor-front" },
  ];

  for (const city of cityDefs) {
    const cityId = b.make(city.id, "city", city.name, excerpt(city.body, 180));
    b.trackPlace(cityId);
    b.relate(countryId, cityId, "includes", "in");

    const districtId = b.make(
      `district/${city.district}`,
      "district",
      city.district.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      excerpt(city.body, 140)
    );
    b.trackPlace(districtId);
    b.relate(cityId, districtId, "contains", "in");

    const buildings: [string, EntityType, string][] = [
      [`building/${city.district}-cafe`, "cafe", `${city.name} Café`],
      [`building/${city.district}-university`, "university", `${city.name} University`],
      [`building/${city.district}-museum`, "museum", `${city.name} Museum`],
    ];

    for (const [bid, btype, btitle] of buildings) {
      b.make(bid, btype, btitle, excerpt(city.body, 120), { city: city.name });
      b.trackPlace(bid);
      b.relate(districtId, bid, "contains", "located in");
      b.relate(bid, districtId, "part of", "contains");
    }
  }

  STATION_NAMES.forEach((name, i) => {
    const id = b.make(
      `place/station-${i}`,
      "place",
      `${name} Station`,
      `Abandoned orbital infrastructure. ${excerpt(world.technology, 110)}`,
      { status: "Abandoned" }
    );
    b.trackPlace(id);
    b.relate("system/technology", id, "funded", "orbits");
  });
}
