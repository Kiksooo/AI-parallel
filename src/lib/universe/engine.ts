import type { WorldPreview } from "@/types/world";
import type { CompiledUniverse } from "./compiler";
import type { SurvivingTrace } from "./types";
import { CivilizationEngine, clearCivilizationState } from "./civilization/engine";
import { worldKey } from "./living/persist";
import { materialCssVars } from "./visual-language";
import type { CulturalMaterialLanguage, MaterialCssVars } from "./visual-language";
import type { PreservationProfile } from "./preservation";
import { clearEmergenceState } from "./emergence/state";
import { clearWitnessed, witnessArtifact } from "./emergence/witness";
import { clearSeamState } from "./phenomenon";
import { observePresence } from "./wonder/observe";
import { buildObjectIndex, type ObjectPhrase } from "./text/object-index";
import { artifactRevision, resolveArtifact } from "./emergence/resolve";
import { traceToEvidence } from "./emergence/evidence";
import type { Evidence } from "./evidence/types";
import { glimpseToSurviving, peekArtifact } from "./text/surviving";

export { clearCivilizationState, clearWitnessed, clearSeamState, clearEmergenceState };

export class UniverseEngine {
  readonly world: WorldPreview;
  private readonly core: CivilizationEngine;
  private index: ObjectPhrase[];

  constructor(world: WorldPreview) {
    this.world = world;
    this.core = new CivilizationEngine(world);
    this.index = buildObjectIndex(this.core.presence.artifacts);
  }

  getObjectIndex(): ObjectPhrase[] {
    return this.index;
  }

  getUniverse(): CompiledUniverse {
    return this.core.universe;
  }

  getField() {
    return this.core.universe.field;
  }

  getPreservation(): PreservationProfile {
    return this.core.preservation;
  }

  getMaterialLanguage(): CulturalMaterialLanguage {
    return this.core.material;
  }

  getCultureStyle(): MaterialCssVars {
    return materialCssVars(this.core.material);
  }

  arrive(): SurvivingTrace {
    this.core.catchUp();
    const trace = this.currentTrace();
    if (trace.evidence) {
      this.core.focusArtifact(trace.evidence.id);
    }
    return trace;
  }

  openArtifact(artifactId: string): SurvivingTrace {
    this.core.focusArtifact(artifactId);
    witnessArtifact(worldKey(this.world), artifactId);
    return this.wrapPeek(artifactId);
  }

  pulse(): void {
    this.core.catchUp();
    this.index = buildObjectIndex(this.core.presence.artifacts);
  }

  refreshIfViewing(artifactId: string | undefined): SurvivingTrace | null {
    if (!artifactId) return null;
    return this.wrapPeek(artifactId);
  }

  /** Resolved evidence for scene rendering — does not change focus. */
  evidenceFor(artifactId: string): Evidence | null {
    const art = this.core.presence.artifacts[artifactId];
    if (!art) return null;
    const resolved = resolveArtifact(art, this.core.emergence);
    return traceToEvidence({
      id: resolved.id,
      kind: resolved.kind,
      medium: resolved.medium,
      fields: resolved.fields,
      lines: resolved.lines,
      image: resolved.image,
      anchorEntityId: resolved.anchorEntityId,
      entityRefs: resolved.entityRefs,
      artifactRefs: resolved.artifactRefs,
      leaks: resolved.leaks,
      sinceTick: resolved.sinceTick,
    });
  }

  /** Ambient + related artifacts for the immersive archive scene. */
  sceneArtifacts(focusId: string | null): {
    focus: Evidence | null;
    related: Evidence[];
    ambient: Evidence[];
  } {
    const { traces, artifacts } = this.core.presence;
    const focus = focusId ? this.evidenceFor(focusId) : null;
    const relatedIds = new Set(focus?.artifactRefs ?? []);
    const related = [...relatedIds]
      .map((id) => this.evidenceFor(id))
      .filter((e): e is Evidence => Boolean(e));

    const exclude = new Set([focusId, ...related.map((r) => r.id)].filter(Boolean));
    const ambient = traces
      .filter((t) => !exclude.has(t.id))
      .slice(0, 14)
      .map((t) => this.evidenceFor(t.id))
      .filter((e): e is Evidence => Boolean(e));

    void artifacts;
    return { focus, related, ambient };
  }

  private wrapPeek(artifactId: string): SurvivingTrace {
    const trace = peekArtifact(this.core, artifactId);
    if (trace) {
      trace.revision = artifactRevision(this.core.emergence, artifactId);
    }
    return trace;
  }

  private currentTrace(): SurvivingTrace {
    const trace = glimpseToSurviving(observePresence(this.core));
    if (trace.evidence) {
      trace.revision = artifactRevision(
        this.core.emergence,
        trace.evidence.id
      );
    }
    return trace;
  }
}
