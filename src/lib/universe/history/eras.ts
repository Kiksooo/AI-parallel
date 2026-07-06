import type { SimulationContext } from "./context";

export function runSeed(ctx: SimulationContext): string {
  return ctx.add(
    "seed",
    -10_000_000,
    "physics",
    "Cosmic Seed",
    `Deterministic origin. Premise crystallized: ${ctx.excerpt(ctx.world.premise, 100)}`,
    []
  );
}

export function runPhysics(ctx: SimulationContext, seedId: string): string {
  return ctx.add(
    "physics",
    -9_000_000_000,
    "physics",
    "Fundamental Laws",
    `Gravity, radiation, time. Constants that would outlive every empire. ${ctx.excerpt(ctx.world.overview, 60)}`,
    [seedId]
  );
}

export function runPlanet(ctx: SimulationContext, physicsId: string): string {
  const name = ctx.world.title;
  return ctx.add(
    "planet",
    -4_500_000_000,
    "planet",
    name,
    `A world coalesced. ${ctx.excerpt(ctx.world.overview, 120)}`,
    [physicsId]
  );
}

export function runContinents(ctx: SimulationContext, planetId: string): string[] {
  const names = ["The Western Mass", "Meridian Plate", "The Shattered North", "Southern Shelf"];
  return names.map((name) =>
    ctx.add(
      "continents",
      -4_000_000_000,
      "continent",
      name,
      `Tectonic memory. Borders that would be argued about for millennia.`,
      [planetId]
    )
  );
}

export function runOceans(ctx: SimulationContext, continentIds: string[]): string[] {
  const names = ["The Black Trench", "Glass Sea", "Equatorial Current", "Polar Silence"];
  return names.map((name, i) =>
    ctx.add(
      "oceans",
      -3_800_000_000,
      "ocean",
      name,
      `Salt and current. Trade would follow these paths before roads existed.`,
      [continentIds[i % continentIds.length]]
    )
  );
}

export function runClimate(ctx: SimulationContext, oceanIds: string[]): string[] {
  const zones = ["Ash Belt", "Glass Coast", "The Interior Dry", "Polar Hush"];
  return zones.map((zone, i) =>
    ctx.add(
      "climate",
      -3_000_000_000,
      "climate",
      zone,
      `Climate pattern shaped life to come. ${ctx.excerpt(ctx.world.dailyLife, 80)}`,
      [oceanIds[i % oceanIds.length]]
    )
  );
}

export function runResources(
  ctx: SimulationContext,
  climateIds: string[]
): string[] {
  const resources = ["Deep Ore", "Spice Salt", "Blackwater", "Lattice Crystal"];
  return resources.map((r, i) =>
    ctx.add(
      "resources",
      -800_000_000,
      "resource",
      r,
      `Deposits formed under ${ctx.ledger.get(climateIds[i % climateIds.length])?.title ?? "ancient skies"}. ${ctx.excerpt(ctx.world.economy, 70)}`,
      [climateIds[i % climateIds.length]]
    )
  );
}

export function runPlants(ctx: SimulationContext, resourceIds: string[]): string[] {
  const flora = ["Glass Kelp", "Ironroot", "Ash Wheat", "Trench Moss"];
  return flora.map((name, i) =>
    ctx.add(
      "plants",
      -50_000_000,
      "plant",
      name,
      `First flora. ${ctx.excerpt(ctx.world.dailyLife, 70)} Agriculture would begin here.`,
      [resourceIds[i % resourceIds.length]]
    )
  );
}

export function runSpecies(
  ctx: SimulationContext,
  resourceIds: string[]
): string[] {
  const lineages = ["First Walkers", "Burrow Kin", "Sky Grazers", "The Later Kind"];
  return lineages.map((s, i) => {
    const id = ctx.add(
      "species",
      -200_000_000,
      "species",
      s,
      i === 3
        ? `Ancestors of everyone alive in ${ctx.presentYear}. ${ctx.excerpt(ctx.world.culture, 90)}`
        : `Extinct lineage. Bones still turn up in quarries.`,
      [resourceIds[i % resourceIds.length]]
    );
    if (i < 3) {
      ctx.scar(
        "extinct_species",
        `Fossils of ${s}`,
        `Quarry workers still find teeth attributed to ${s}.`,
        id,
        -50_000
      );
    }
    return id;
  });
}

export function runSettlements(
  ctx: SimulationContext,
  speciesId: string
): string[] {
  const sites = [
    { name: "First Shore Camp", place: "city/coastal" },
    { name: "River Crossing", place: "city/capital" },
    { name: "High Mesa Village", place: "city/cultural" },
    { name: "Smoke Ford", place: "city/industrial" },
    { name: "Glass Ridge", place: "city/tech" },
  ];
  return sites.map((s) =>
    ctx.add(
      "settlements",
      -9000,
      "settlement",
      s.name,
      `Permanent fire. Walls of mud and promise. Became ${s.name.split(" ")[0]}'s ancestor city.`,
      [speciesId]
    )
  );
}

export function runLanguages(
  ctx: SimulationContext,
  settlementIds: string[]
): string[] {
  const langs = ["Old Meridian", "Coastal Pidgin", "Ash Cant", "Court Standard"];
  return langs.map((name, i) =>
    ctx.add(
      "languages",
      -7500 + i * 100,
      "language",
      name,
      `Speech diverged. Writing came later. Empires would fight over spelling.`,
      [settlementIds[i % settlementIds.length]]
    )
  );
}

export function runKingdoms(
  ctx: SimulationContext,
  settlementIds: string[]
): string[] {
  const names = ["Aurelia", "Kharos", "Meridian", "North Calyx", "Ossuary"];
  return names.map((name, i) => {
    const id = ctx.add(
      "kingdoms",
      -6000 + i * 400,
      "kingdom",
      `Kingdom of ${name}`,
      `Crown line ${i + 1}. ${ctx.excerpt(ctx.world.government, 90)}`,
      [settlementIds[i % settlementIds.length]]
    );
    ctx.scar(
      "old_border",
      `${name} border stones`,
      `Survey markers from the Kingdom of ${name} still slice through farmland.`,
      id,
      -4200 + i * 200
    );
    return id;
  });
}

export function runReligions(
  ctx: SimulationContext,
  kingdomIds: string[]
): string[] {
  const faiths = [
    { name: "The Order of the Veil", founder: "Sister Maren", oppressor: 0 },
    { name: "The Order of the Last Signal", founder: "Prophet Iri", oppressor: 1 },
    { name: "Dominant Faith", founder: "Archivist Vale", oppressor: 2 },
    { name: "The Order of the Broken Sun", founder: "Sun-Reader Oke", oppressor: 3 },
  ];

  return faiths.map((f, i) => {
    const founderId = ctx.add(
      "religions",
      -2800 + i * 150,
      "person",
      f.founder,
      `Founded ${f.name} after exile from the ${ctx.ledger.get(kingdomIds[f.oppressor])?.title ?? "old empire"}.`,
      [kingdomIds[f.oppressor]]
    );

    const faithId = ctx.add(
      "religions",
      -2700 + i * 150,
      "religion",
      f.name,
      `${ctx.excerpt(ctx.world.culture, 110)} Born from oppression, survived burning.`,
      [founderId, kingdomIds[f.oppressor]]
    );

    ctx.add(
      "religions",
      -2600 + i * 150,
      "religion",
      `Sacred Text of ${f.name}`,
      `One of twelve books that survived the purges. ${ctx.excerpt(ctx.world.books[i % ctx.world.books.length]?.synopsis ?? ctx.world.culture, 80)}`,
      [faithId, founderId]
    );

    ctx.scar(
      "forgotten_god",
      `Shrine to pre-${f.name} god`,
      `Locals leave offerings to a name priests refuse to speak.`,
      faithId,
      -2400
    );

    ctx.scar(
      "holiday",
      `${f.name} Remembrance`,
      `Annual silence. Politicians attend without believing.`,
      faithId,
      -2100
    );

    return faithId;
  });
}

export function runCultures(
  ctx: SimulationContext,
  religionIds: string[],
  languageIds: string[]
): string[] {
  const cultures = ["River Festival Culture", "Harbor Cosmopolitanism", "Highland Silence", "Archive Tradition"];
  return cultures.map((name, i) =>
    ctx.add(
      "cultures",
      -2200 + i * 80,
      "culture",
      name,
      `${ctx.excerpt(ctx.world.culture, 90)} Diverged from ${ctx.ledger.get(languageIds[i % languageIds.length])?.title ?? "older speech"}.`,
      [religionIds[i % religionIds.length], languageIds[i % languageIds.length]]
    )
  );
}

export function runWars(
  ctx: SimulationContext,
  kingdomIds: string[],
  religionIds: string[]
): string[] {
  const wars = [
    "The Salt War",
    "War of the Three Crowns",
    "The Faith Rebellion",
    "Border Tensions Escalate",
  ];

  return wars.map((title, i) =>
    ctx.add(
      "wars",
      -1800 + i * 300,
      "war",
      title,
      `${ctx.excerpt(ctx.world.headlines[i % ctx.world.headlines.length]?.summary ?? ctx.world.government, 100)}`,
      [kingdomIds[i % kingdomIds.length], religionIds[i % religionIds.length]]
    )
  );
}

export function runTrade(
  ctx: SimulationContext,
  warIds: string[],
  resourceIds: string[]
): string[] {
  const routes = ["Silk Circuit", "Ore Road", "Harbor League", "Night Market"];
  return routes.map((route, i) =>
    ctx.add(
      "trade",
      -600 + i * 80,
      "trade_route",
      route,
      `Peace through exchange after ${ctx.ledger.get(warIds[i % warIds.length])?.title ?? "the last war"}. ${ctx.excerpt(ctx.world.economy, 80)}`,
      [warIds[i % warIds.length], resourceIds[i % resourceIds.length]]
    )
  );
}

export function runTechnology(
  ctx: SimulationContext,
  tradeIds: string[],
  warIds: string[]
): string[] {
  const inventions = [
    { name: "Lattice Engine", problem: "siege famine" },
    { name: "Signal Mathematics", problem: "collapsed bridges" },
    { name: "Orbital Relay", problem: "lost fleets" },
    { name: "Synthetic Grain", problem: "ash winters" },
  ];

  return inventions.map((inv, i) => {
    const war = ctx.ledger.get(warIds[i % warIds.length]);
    return ctx.add(
      "technology",
      -220 + i * 40,
      "invention",
      inv.name,
      `Invented to solve ${inv.problem} after ${war?.title ?? "the wars"}. ${ctx.excerpt(ctx.world.technology, 70)}`,
      [tradeIds[i % tradeIds.length], warIds[i % warIds.length]]
    );
  });
}

export function runEmpires(
  ctx: SimulationContext,
  kingdomIds: string[],
  techIds: string[]
): string[] {
  const empireId = ctx.add(
    "empires",
    -180,
    "empire",
    ctx.world.title,
    `Unified state. ${ctx.excerpt(ctx.world.government, 120)}`,
    [kingdomIds[0], techIds[0]]
  );

  ctx.add(
    "empires",
    -160,
    "law",
    "Charter of Unified Territories",
    `Law that still governs. ${ctx.excerpt(ctx.world.government, 90)}`,
    [empireId]
  );

  return [empireId];
}

export function runCollapse(
  ctx: SimulationContext,
  empireIds: string[],
  kingdomIds: string[]
): string[] {
  const collapses = kingdomIds.slice(0, 4).map((kid, i) => {
    const kingdom = ctx.ledger.get(kid);
    const id = ctx.add(
      "collapse",
      -120 + i * 20,
      "collapse",
      `Fall of ${kingdom?.title ?? "the old crown"}`,
      `Succession crisis. Province broke away. ${ctx.excerpt(ctx.world.overview, 80)}`,
      [empireIds[0], kid]
    );

    ctx.scar(
      "ruin",
      `Ruins of ${kingdom?.title ?? "the kingdom"}`,
      `Tourists photograph walls older than the present republic.`,
      id,
      -100 + i * 10
    );

    ctx.scar(
      "dead_language",
      `${kingdom?.title?.split(" ").pop() ?? "Old"} Script`,
      `Street signs use the alphabet. Court records do not.`,
      id,
      -95 + i * 10
    );

    return id;
  });

  ctx.scar(
    "abandoned_factory",
    "Pre-collapse industrial ring",
    `Machines hum on holidays only. Union ghosts in the walls.`,
    empireIds[0],
    -80
  );

  ctx.scar(
    "ancient_satellite",
    "Kestrel Relay",
    `Still transmits on a frequency children learn before they sleep.`,
    empireIds[0],
    -60
  );

  ctx.scar(
    "lost_alphabet",
    "Meridian Glyphs",
    `Found on bridge keystones. No university agrees on pronunciation.`,
    kingdomIds[1] ?? empireIds[0],
    -70
  );

  return collapses;
}

export function runCompanies(
  ctx: SimulationContext,
  tradeIds: string[],
  techIds: string[],
  empireIds: string[]
): string[] {
  const paras = ctx.world.economy.split(/\n\n+/).filter(Boolean);
  return paras.slice(0, 5).map((para, i) => {
    const title = para.split(/[.!?]/)[0]?.trim().slice(0, 50) || `Consortium ${i + 1}`;
    const founder = ctx.world.famousPeople[i % ctx.world.famousPeople.length]?.name ?? "Unknown founders";
    return ctx.add(
      "companies",
      ctx.presentYear - 80 + i * 5,
      "company",
      title,
      `Founded by ${founder}'s circle. Grew from ${ctx.ledger.get(tradeIds[i % tradeIds.length])?.title ?? "trade routes"}. ${ctx.excerpt(para, 80)}`,
      [tradeIds[i % tradeIds.length], techIds[i % techIds.length], empireIds[0]]
    );
  });
}

export function runInternet(
  ctx: SimulationContext,
  techIds: string[]
): string[] {
  return [
    ctx.add(
      "internet",
      ctx.presentYear - 25,
      "network",
      "The Network Emerges",
      ctx.excerpt(ctx.world.internet, 160),
      [techIds[0] ?? techIds[techIds.length - 1]]
    ),
  ];
}

export function runMemesEra(
  ctx: SimulationContext,
  internetIds: string[],
  cultureIds: string[]
): string[] {
  return ctx.world.memes.map((m, i) =>
    ctx.add(
      "memes",
      ctx.presentYear - 5 + i,
      "meme",
      m.title,
      m.description,
      [internetIds[0], cultureIds[i % cultureIds.length]].filter(Boolean)
    )
  );
}

export function runPolitics(
  ctx: SimulationContext,
  empireIds: string[],
  collapseIds: string[]
): string[] {
  return [
    ctx.add(
      "politics",
      ctx.presentYear - 1,
      "law",
      "Present Political Order",
      `Government reacts to everything beneath it. ${ctx.excerpt(ctx.world.government, 120)}`,
      [empireIds[0], ...collapseIds.slice(0, 2)]
    ),
  ];
}

export function runModern(
  ctx: SimulationContext,
  empireIds: string[],
  collapseIds: string[],
  religionIds: string[],
  techIds: string[]
): string[] {
  const modern: string[] = [];

  const systems = [
    ["system/government", "Government", ctx.world.government],
    ["system/economy", "Economy", ctx.world.economy],
    ["system/culture", "Culture", ctx.world.culture],
    ["system/technology", "Technology", ctx.world.technology],
    ["system/daily-life", "Daily Life", ctx.world.dailyLife],
    ["system/internet", "The Network", ctx.world.internet],
  ] as const;

  for (const [id, title, body] of systems) {
    modern.push(
      ctx.add(
        "modern",
        ctx.presentYear - 30,
        "system",
        title,
        ctx.excerpt(body, 200),
        [empireIds[0], ...collapseIds.slice(0, 2)]
      )
    );
  }

  const cities: [string, string, string][] = [
    ["city/capital", "Capital", ctx.world.government],
    ["city/industrial", "Industrial City", ctx.world.economy],
    ["city/cultural", "Cultural City", ctx.world.culture],
    ["city/tech", "Tech City", ctx.world.technology],
    ["city/coastal", "Coastal City", ctx.world.dailyLife],
  ];

  cities.forEach(([, name, body], i) => {
    modern.push(
      ctx.add(
        "modern",
        ctx.presentYear - 25 + i,
        "city",
        name,
        ctx.excerpt(body, 160),
        [empireIds[0], collapseIds[i % collapseIds.length]]
      )
    );
  });

  ctx.world.famousPeople.forEach((p, i) => {
    modern.push(
      ctx.add(
        "modern",
        ctx.presentYear - 10 + i,
        "person",
        p.name,
        `${p.bio} Some say ${p.name.split(" ")[0]} secretly observes ${ctx.ledger.get(religionIds[i % religionIds.length])?.title ?? "old rites"}.`,
        [empireIds[0], religionIds[i % religionIds.length], techIds[i % techIds.length]]
      )
    );
  });

  return modern;
}

export function runNews(
  ctx: SimulationContext,
  modernIds: string[],
  warIds: string[]
): string[] {
  return ctx.world.headlines.map((h, i) =>
    ctx.add(
      "news",
      ctx.presentYear,
      "news",
      h.title,
      h.summary,
      [modernIds[i % modernIds.length], warIds[i % warIds.length]]
    )
  );
}
