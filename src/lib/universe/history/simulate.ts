import type { WorldPreview } from "@/types/world";
import { seedFromWorld, SimulationContext } from "./context";
import {
  runClimate,
  runCollapse,
  runCompanies,
  runContinents,
  runCultures,
  runEmpires,
  runInternet,
  runKingdoms,
  runLanguages,
  runMemesEra,
  runModern,
  runNews,
  runOceans,
  runPhysics,
  runPlanet,
  runPlants,
  runPolitics,
  runReligions,
  runResources,
  runSeed,
  runSettlements,
  runSpecies,
  runTechnology,
  runTrade,
  runWars,
} from "./eras";
import { materializeGraph } from "./materialize";
import { LineageStore } from "./lineage";
import type { CivilizationChronicle, SimulatedUniverse } from "./types";

/**
 * Civilization engine — foundations first, news last.
 * The explorer only ever sees the surface.
 */
export function simulateCivilization(world: WorldPreview): SimulatedUniverse {
  const seed = seedFromWorld(world);
  const ctx = new SimulationContext(world, seed);

  const seedId = runSeed(ctx);
  const physicsId = runPhysics(ctx, seedId);
  const planetId = runPlanet(ctx, physicsId);
  const continentIds = runContinents(ctx, planetId);
  const oceanIds = runOceans(ctx, continentIds);
  const climateIds = runClimate(ctx, oceanIds);
  const resourceIds = runResources(ctx, climateIds);
  const plantIds = runPlants(ctx, resourceIds);
  const speciesIds = runSpecies(ctx, plantIds);
  const settlementIds = runSettlements(ctx, speciesIds[speciesIds.length - 1]);
  const languageIds = runLanguages(ctx, settlementIds);
  const kingdomIds = runKingdoms(ctx, settlementIds);
  const religionIds = runReligions(ctx, kingdomIds);
  const cultureIds = runCultures(ctx, religionIds, languageIds);
  const warIds = runWars(ctx, kingdomIds, religionIds);
  const tradeIds = runTrade(ctx, warIds, resourceIds);
  const techIds = runTechnology(ctx, tradeIds, warIds);
  const empireIds = runEmpires(ctx, kingdomIds, techIds);
  const collapseIds = runCollapse(ctx, empireIds, kingdomIds);
  const companyIds = runCompanies(ctx, tradeIds, techIds, empireIds);
  const internetIds = runInternet(ctx, techIds);
  runMemesEra(ctx, internetIds, cultureIds);
  const politicsIds = runPolitics(ctx, empireIds, collapseIds);
  const modernIds = runModern(ctx, empireIds, collapseIds, religionIds, techIds);
  runNews(ctx, modernIds, warIds);

  void cultureIds;
  void companyIds;
  void politicsIds;
  void languageIds;

  const chronicle: CivilizationChronicle = {
    seed,
    presentYear: ctx.presentYear,
    records: ctx.records,
    scars: ctx.scars,
    ledger: ctx.ledger,
  };

  const graph = materializeGraph(world, chronicle);

  return { graph, chronicle, lineage: new LineageStore(chronicle) };
}

export type { CivilizationChronicle, SimulatedUniverse };
