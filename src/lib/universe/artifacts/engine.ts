import type { ArtifactArchive } from "./types";
import { revealArchive } from "@/lib/universe/compiler/reveal-archive";
import type { RevealInput } from "./reveal-input";

/**
 * @deprecated Use revealArchive from @/lib/universe/compiler.
 * Artifacts are revealed from chronicle records, not drafted at render time.
 */
export class ArtifactEngine {
  static reveal(input: RevealInput): ArtifactArchive {
    return revealArchive(input);
  }
}

export type { RevealInput } from "./reveal-input";
