import type { Evidence } from "@/lib/universe/evidence";

/**
 * UI-safe. Intersection only — never generation.
 */

export interface Glimpse {
  key: string;
  evidence: Evidence | null;
  leaks?: string[];
  implication?: string;
  trace?: { token: string; label: string };
  silent: boolean;
  /** A second trace that quietly disagrees — no announcement */
  seam?: Evidence;
}
