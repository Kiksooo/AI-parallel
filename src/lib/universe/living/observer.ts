import type { Glimpse } from "@/lib/universe/types";

/** @deprecated Orphaned path */
export function observe(living: { state: { simTick: number; focusId: string | null }; persist: () => void }): Glimpse {
  living.persist();
  return {
    key: `t${living.state.simTick}-${living.state.focusId ?? "void"}`,
    evidence: null,
    silent: true,
  };
}
