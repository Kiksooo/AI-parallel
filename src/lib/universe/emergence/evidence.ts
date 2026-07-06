import type { Evidence } from "@/lib/universe/evidence/types";
import type { LeakedTrace } from "./types";

export function traceToEvidence(trace: LeakedTrace): Evidence {
  return {
    id: trace.id,
    kind: trace.kind,
    medium: trace.medium,
    fields: trace.fields,
    lines: trace.lines,
    image: trace.image,
    artifactRefs: trace.artifactRefs,
  };
}
