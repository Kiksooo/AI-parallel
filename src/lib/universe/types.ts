import type { Evidence } from "@/lib/universe/evidence";

export interface SurvivingTrace {
  key: string;
  evidence: Evidence | null;
  seam?: Evidence;
  silent: boolean;
  revision?: number;
}

/** @internal */
export interface Glimpse {
  key: string;
  evidence: import("@/lib/universe/evidence").Evidence | null;
  leaks?: string[];
  implication?: string;
  trace?: { token: string; label: string };
  silent: boolean;
  seam?: import("@/lib/universe/evidence").Evidence;
}
