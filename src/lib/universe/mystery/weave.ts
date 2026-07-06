import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "@/lib/entity-graph/types";
import { addEntity, linkEntities } from "@/lib/entity-graph/graph-mutations";
import type { MysteryBinding, MysteryVault, UncertaintyKind } from "./types";

export function weaveMysteries(
  graph: EntityGraph,
  world: WorldPreview,
  seed: number
): MysteryVault {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const bindings = new Map<string, MysteryBinding>();
  const ambient: string[] = [];

  const attach = (entityId: string, binding: MysteryBinding) => {
    bindings.set(entityId, binding);
  };

  seedMissingCentury(graph, world, rng, attach, ambient);
  seedContradictions(graph, world, rng, attach);
  seedImpossibleArtifacts(graph, world, rng, attach);
  seedUntranslatable(graph, world, rng, attach);
  seedUnknownBuilders(graph, world, rng, attach);
  seedMapDrift(graph, world, rng, attach, ambient);
  seedMaybeFictional(graph, world, rng, attach);
  seedUnfinished(graph, world, rng, attach, ambient);
  seedUrbanMyths(graph, world, rng, attach, ambient);
  seedConspiracies(graph, world, rng, attach);
  seedAnomalies(graph, world, rng, attach);
  seedBroadcasts(graph, world, rng, attach, ambient);
  seedAbandonedLabs(graph, world, rng, attach);
  seedIllegalFaiths(graph, world, rng, attach);
  seedForbiddenBooks(graph, world, rng, attach);
  seedDisappearances(graph, world, rng, attach);
  seedVanishedCities(graph, world, rng, attach);
  seedMisremembered(graph, world, rng, attach);

  stainPresent(graph, bindings, rng);

  return { bindings, ambient, seed };
}

function seedMissingCentury(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void,
  ambient: string[]
) {
  const id = "mystery/missing-century";
  const start = 1100 + Math.floor(rng() * 400);
  addEntity(
    graph,
    id,
    "event",
    `The Missing ${start}s`,
    `No census. No weather records. No births. Historians call it a clerical error. Three kingdoms insist they ruled through it.`,
    { status: "Unexplained gap" }
  );
  linkEntities(graph, "world", id, "cannot explain", "haunts");
  attach(id, binding(id, "missing_century", [
    `What happened during the missing ${start}s?`,
    "Why do three archives skip the same century?",
    "Who benefits from the gap?",
  ], [
    "Court historians say plague.",
    "Monastery ledgers say nothing happened.",
    "Ruins suggest something did.",
  ], [
    `[torn] ...between ${start} and ${start + 99} no document survives intact...`,
    "A margin note: they burned the years on purpose.",
  ]));
  ambient.push(`Somewhere a century is missing from every map.`);
}

function seedContradictions(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  world.headlines.slice(0, 3).forEach((h, i) => {
    const id = `mystery/disputed-${i}`;
    addEntity(
      graph,
      id,
      "news",
      `Disputed: ${h.title}`,
      `Official version: ${h.summary.slice(0, 80)}. Underground pamphlets tell the opposite story. Both have witnesses.`,
      { status: "Historians disagree" }
    );
    linkEntities(graph, `news/${i}`, id, "contradicted by", "disputes");
    attach(id, binding(id, "contradiction", [
      "Which archive is lying?",
      "Who was present that day?",
      "Why do survivors remember differently?",
    ], [
      `State broadcast: ${h.title}`,
      `Banned pamphlet: the opposite of ${h.title.toLowerCase()}`,
    ], [`[illegible] ...and then the square was empty...`]));
  });
}

function seedImpossibleArtifacts(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const names = ["The Zero Compass", "Glass That Remembers", "The Backward Gear", "A Coin From Tomorrow"];
  names.forEach((name, i) => {
    const id = `mystery/artifact-${i}`;
    addEntity(
      graph,
      id,
      "discovery",
      name,
      `Found in strata older than the species that supposedly made it. ${world.technology.slice(0, 60)}`,
      { status: "Impossible date" }
    );
    linkEntities(graph, "city/tech", id, "cannot house", "found beneath");
    attach(id, binding(id, "impossible_artifact", [
      "What machine made this?",
      "Why is it warm to the touch?",
      "Who hid it under the university?",
    ], [], [`Museum label: replica. Basement crate: original.`]));
  });
}

function seedUntranslatable(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/untranslatable-corpus";
  addEntity(
    graph,
    id,
    "book",
    "The Ash Syntax Manuscript",
    `Twelve pages. Language related to nothing living. Fourteen competing translations. None agree on the first line.`,
    { status: "Untranslatable" }
  );
  attach(id, binding(id, "untranslatable", [
    "What does the first word mean?",
    "Why did four scholars go silent after translating it?",
    "Is the language extinct or invented?",
  ], [
    "Translation A: a prayer.",
    "Translation B: a warning.",
    "Translation C: a grocery list.",
  ], [`[smudged] ...the word they keep circling...`]));
}

function seedUnknownBuilders(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/unknown-bridge";
  addEntity(
    graph,
    id,
    "place",
    "The Bridge With No Mason Marks",
    `Spans a gorge no cartographer mapped. Stone not from this continent. Locals use it daily. No one claims they built it.`,
    { status: "Unknown builder" }
  );
  linkEntities(graph, "city/cultural", id, "denies building", "predates");
  attach(id, binding(id, "unknown_builder", [
    "Who cut these stones?",
    "Why is the bridge famous if nobody built it?",
    "What is on the other side in old maps?",
  ], [], [`Tourist plaque: erected 1842. Core sample: older than agriculture.`]));
}

function seedMapDrift(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void,
  ambient: string[]
) {
  const id = "mystery/map-drift";
  addEntity(
    graph,
    id,
    "discovery",
    "Cartographic Drift",
    `Official maps show a lake. Satellite shows a city block. Both updated the same week.`,
    { status: "Maps disagree" }
  );
  attach(id, binding(id, "map_drift", [
    "Which map is real?",
    "Who reprinted the atlases overnight?",
    "Did the lake ever exist?",
  ], [
    "School textbook: the lake.",
    "Pilot charts: the block.",
  ], []));
  ambient.push("Two maps of the same street disagree.");
}

function seedMaybeFictional(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  world.famousPeople.forEach((p, i) => {
    if (i % 2 !== 0) return;
    const id = `mystery/maybe-fictional-${i}`;
    addEntity(
      graph,
      id,
      "person",
      `${p.name}?`,
      `Everyone remembers ${p.name}. No birth record. No childhood friend agrees on their face. ${p.role}.`,
      { role: "Disputed existence" }
    );
    linkEntities(graph, `person/${slug(p.name)}`, id, "disputed by", "questions");
    attach(id, binding(id, "maybe_fictional", [
      `Did ${p.name} ever exist?`,
      "Why do three portraits show different people?",
      "Who inserted them into the textbooks?",
    ], [
      `${p.name} gave a speech in ${world.year - 5}.`,
      `Archive fire: all photos of ${p.name} lost the same night.`,
    ], []));
  });
}

function seedUnfinished(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void,
  ambient: string[]
) {
  const id = "mystery/unfinished-trial";
  addEntity(
    graph,
    id,
    "event",
    "The Trial That Never Ended",
    `Court adjourned in 2189. Docket still open. Defendant's name redacted. Journalists waiting outside ever since.`,
    { status: "Unfinished" }
  );
  attach(id, binding(id, "unfinished", [
    "Who is on trial?",
    "Why can't the case be closed?",
    "What was said in the sealed hour?",
  ], [], [`[water damage] ...the verdict was——`]));
  ambient.push("A courthouse light still on after midnight.");
}

function seedUrbanMyths(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void,
  ambient: string[]
) {
  const myths = [
    "The Elevator That Only Goes Down",
    "Children Who Speak Dead Languages in Sleep",
    "The Minister's Double",
  ];
  myths.forEach((myth, i) => {
    const id = `mystery/myth-${i}`;
    addEntity(graph, id, "meme", myth, world.memes[i % world.memes.length]?.description ?? world.internet.slice(0, 100), {
      reach: "Whispered",
    });
    attach(id, binding(id, "urban_myth", [
      `Is ${myth.toLowerCase()} real?`,
      "Who started telling this story?",
      "Why does every district have a version?",
    ], [], []));
    ambient.push(myth + ".");
  });
}

function seedConspiracies(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/conspiracy-silence";
  addEntity(
    graph,
    id,
    "event",
    "The Week the Archives Went Quiet",
    `Every municipal server offline. When they returned, six names were gone from every database. Government says migration error.`,
    { status: "Conspiracy theory" }
  );
  attach(id, binding(id, "conspiracy", [
    "Whose names were erased?",
    "Why do printed phone books still list them?",
    "Who ordered the silence?",
  ], [
    "Official: scheduled maintenance.",
    "Janitor's blog: men in gray coats.",
  ], []));
}

function seedAnomalies(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/archaeological-anomaly";
  addEntity(
    graph,
    id,
    "place",
    "Strata That Shouldn't Exist",
    `Dig site under the industrial ring. Pottery from five civilizations in one layer. Site closed. Researchers reassigned.`,
    { status: "Anomaly" }
  );
  attach(id, binding(id, "anomaly", [
    "How did five eras occupy one layer?",
    "What did the lead archaeologist find on the last day?",
    "Why was the pit filled with concrete overnight?",
  ], [], [`Field note fragment: ...they were all using the same kiln...`]));
}

function seedBroadcasts(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void,
  ambient: string[]
) {
  for (let i = 0; i < 3; i++) {
    const id = `mystery/broadcast-${i}`;
    addEntity(
      graph,
      id,
      "network",
      `Signal ${880 + i * 17}`,
      `Unregistered frequency. Voice reads numbers then weeps. Been broadcasting since before the relay was built.`,
      { status: "Unexplained broadcast" }
    );
    linkEntities(graph, "place/station-0", id, "might originate from", "heard near");
    attach(id, binding(id, "broadcast", [
      "Who is speaking?",
      "What do the numbers mean?",
      "Why do listeners dream the same dream?",
    ], [], []));
    ambient.push(`Static on a frequency that shouldn't exist.`);
  }
}

function seedAbandonedLabs(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/abandoned-lab";
  addEntity(
    graph,
    id,
    "building",
    "Research Block Theta",
    `Sealed decade ago. Instruments still running. No power bill. Neighbors report humming on windless nights.`,
    { status: "Abandoned" }
  );
  linkEntities(graph, "city/tech", id, "disavows", "hidden in");
  attach(id, binding(id, "abandoned_lab", [
    "What were they measuring?",
    "Who pays the electricity?",
    "Why do evacuation maps omit this block?",
  ], [], [`Sticker on door: BIOHAZARD. Scratch beneath: WELCOME HOME.`]));
}

function seedIllegalFaiths(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/illegal-faith";
  addEntity(
    graph,
    id,
    "religion",
    "The Unlicensed Choir",
    `Original meaning lost. Hymns in grammar no priest recognizes. Meets in parking garages. Politicians photographed leaving.`,
    { status: "Illegal" }
  );
  attach(id, binding(id, "illegal_faith", [
    "What did this religion originally mean?",
    "Why is the oldest hymn untranslatable?",
    "Which minister secretly attends?",
  ], [
    "State theology: a cult.",
    "Members: the oldest faith.",
  ], []));
}

function seedForbiddenBooks(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  world.books.slice(0, 2).forEach((b, i) => {
    const id = `mystery/forbidden-${i}`;
    addEntity(
      graph,
      id,
      "book",
      `Seized Copy: ${b.title}`,
      `Legal to cite. Illegal to possess complete text. Page 90 missing in every edition. ${b.synopsis.slice(0, 60)}`,
      { status: "Forbidden" }
    );
    linkEntities(graph, `book/${i}`, id, "redacted as", "shadow of");
    attach(id, binding(id, "forbidden_text", [
      "What is on page 90?",
      "Why do all copies end mid-sentence?",
      "Who owns the only uncut print?",
    ], [], [`[redacted] ...and the city was never the same...`]));
  });
}

function seedDisappearances(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/vanished-expedition";
  addEntity(
    graph,
    id,
    "event",
    "The Ninth Expedition",
    `Left with fanfare. Radio silence day four. Returned empty vehicles. Cameras filming blank seats. Families insist they waved goodbye.`,
    { status: "Unsolved" }
  );
  attach(id, binding(id, "disappearance", [
    "Where did the crew go?",
    "Who was in the seats on the broadcast?",
    "Why does the manifest list twelve and the footage show eight?",
  ], [], []));
}

function seedVanishedCities(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  const id = "mystery/vanished-city";
  addEntity(
    graph,
    id,
    "city",
    "Mercer",
    `Appears on pre-war maps. Absent on official ones. Taxi drivers refuse the name. Elderly insist they went to school there.`,
    { status: "Vanished from maps" }
  );
  attach(id, binding(id, "vanished_city", [
    "Did Mercer exist?",
    "Why do three generations remember it?",
    "Who removed it from the atlas?",
  ], [
    "Planning office: never existed.",
    "Ruins at grid reference: occupied.",
  ], []));
}

function seedMisremembered(
  graph: EntityGraph,
  world: WorldPreview,
  rng: () => number,
  attach: (id: string, b: MysteryBinding) => void
) {
  world.famousPeople.slice(0, 2).forEach((p, i) => {
    const id = `mystery/misremembered-${i}`;
    addEntity(
      graph,
      id,
      "person",
      `${p.name} (as remembered)`,
      `Half the country recalls ${p.name} dying young. Half recall them speaking last week. Both have receipts.`,
      { role: "Misremembered" }
    );
    attach(id, binding(id, "misremembered", [
      `Which memory of ${p.name} is real?`,
      "Why do families disagree at reunions?",
      "Who profits from the confusion?",
    ], [], []));
  });
}

/** Blur certainty on ordinary entities — remove clean answers */
function stainPresent(
  graph: EntityGraph,
  bindings: Map<string, MysteryBinding>,
  rng: () => number
) {
  for (const entity of Object.values(graph.entities)) {
    if (entity.id.startsWith("mystery/")) continue;
    if (rng() % 4 !== 0) continue;

    delete entity.attributes.descendedFrom;
    delete entity.attributes.era;
    delete entity.attributes.year;

    const questions = [
      `What is ${entity.title} really?`,
      `Why does nobody agree about ${entity.title.toLowerCase()}?`,
      `What was erased from the record of ${entity.title.toLowerCase()}?`,
    ];

    bindings.set(entity.id, {
      entityId: entity.id,
      kind: "unfinished",
      questions: [questions[rng() % questions.length]],
      contradictions:
        rng() % 3 === 0
          ? [`Some say: ${entity.summary.slice(0, 50)}`, "Others refuse to speak."]
          : [],
      tornPages:
        rng() % 2 === 0
          ? [`[fragment] ...${entity.title.toLowerCase()}... the rest is ash.`]
          : [],
    });
  }
}

function binding(
  entityId: string,
  kind: UncertaintyKind,
  questions: string[],
  contradictions: string[],
  tornPages: string[]
): MysteryBinding {
  return { entityId, kind, questions, contradictions, tornPages };
}

function slug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
