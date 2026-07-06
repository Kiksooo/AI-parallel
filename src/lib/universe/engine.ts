import type { WorldPreview } from "@/types/world";
import type { Glimpse } from "./types";
import { CivilizationEngine, clearCivilizationState } from "./civilization/engine";
import {
  loadExplorerKnowledge,
  recordEncounter,
  saveExplorerKnowledge,
  type PersonalMemory,
} from "@/lib/explorer-memory";
import { getEntity } from "@/lib/entity-graph/build-entity-graph";
import { worldKey } from "./living/persist";
import { clearWitnessed } from "./emergence/witness";
import { clearSeamState } from "./phenomenon";
import { observePresence } from "./wonder/observe";

export { clearCivilizationState, clearWitnessed, clearSeamState };

export class UniverseEngine {
  readonly world: WorldPreview;
  private readonly core: CivilizationEngine;
  private knowledge: PersonalMemory;

  constructor(world: WorldPreview) {
    this.world = world;
    this.core = new CivilizationEngine(world);
    this.knowledge = loadExplorerKnowledge(worldKey(world));
  }

  arrive(): Glimpse {
    this.core.catchUp();
    if (!this.core.runtime.focusId) {
      const surface = Object.values(this.core.graph.entities).find(
        (e) => e.type === "news"
      );
      this.core.runtime.focusId = surface?.id ?? null;
    }
    return this.observe();
  }

  stumble(token: string): Glimpse {
    const id = this.core.resolveToken(token);
    if (id) {
      const entity = getEntity(this.core.graph, id);
      if (entity) {
        const { memory } = recordEncounter(
          this.knowledge,
          entity,
          this.core.runtime.simTick
        );
        this.knowledge = memory;
        saveExplorerKnowledge(this.knowledge);
      }
      this.core.focus(id);
    }
    return this.observe();
  }

  pulse(): void {
    this.core.tick(true);
  }

  observe(): Glimpse {
    return observePresence(this.core);
  }
}
