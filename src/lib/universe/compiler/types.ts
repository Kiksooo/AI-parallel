import type { WorldField } from "@/lib/universe/systems";
import type { EntityGraph } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import type { ArtifactArchive } from "@/lib/universe/artifacts/types";
import type { CivilizationChronicle } from "@/lib/universe/history/types";
import type { MysteryVault } from "@/lib/universe/mystery/types";
import type { PreservationProfile } from "@/lib/universe/preservation";
import type { CulturalMaterialLanguage } from "@/lib/universe/visual-language";
import type { UniverseLayers } from "./layers";
import type { WorldSeed } from "./seed";

/**
 * The universe as it exists before anyone looks.
 * Rendering only indexes into this structure.
 */
export interface CompiledUniverse {
  world: WorldPreview;
  seed: WorldSeed;
  /** Living systems — reality itself */
  field: WorldField;
  chronicle: CivilizationChronicle;
  graph: EntityGraph;
  layers: UniverseLayers;
  memory: CivilizationMemory;
  mystery: MysteryVault;
  material: CulturalMaterialLanguage;
  preservation: PreservationProfile;
  archive: ArtifactArchive;
}
