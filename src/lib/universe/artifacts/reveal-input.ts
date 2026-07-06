import type { EntityGraph } from "@/lib/entity-graph/types";
import type { WorldPreview } from "@/types/world";
import type { CivilizationChronicle } from "@/lib/universe/history/types";
import type { CivilizationMemory } from "@/lib/universe/civilization/memory";
import type { PreservationProfile } from "@/lib/universe/preservation";
import type { CulturalMaterialLanguage } from "@/lib/universe/visual-language";
import type { UniverseLayers } from "@/lib/universe/compiler/layers";

export interface RevealInput {
  world: WorldPreview;
  graph: EntityGraph;
  chronicle: CivilizationChronicle;
  layers: UniverseLayers;
  memory: CivilizationMemory;
  preservation: PreservationProfile;
  material: CulturalMaterialLanguage;
}
