export { compilePresence } from "./compile";
export { emergeTick } from "./emerge";
export { intersect, toGlimpse } from "./intersect";
export {
  applyEntityDrift,
  artifactRevision,
  resolveArtifact,
  resolveTrace,
  resolvedTraces,
} from "./resolve";
export {
  clearEmergenceState,
  freshEmergence,
  loadEmergence,
  saveEmergence,
  EMERGENCE_STORAGE_KEY,
} from "./state";
export type { EmergenceState, EntityDrift, ArtifactRevision } from "./state";
export type { LeakedTrace, WorldPresence } from "./types";
export { PRESENCE_WITNESS_KEY } from "./types";
