import type { ArtifactMedium } from "@/lib/universe/artifacts/types";

export type EvidenceKind =
  | "receipt"
  | "road_sign"
  | "photograph"
  | "weather"
  | "schedule"
  | "monument"
  | "poster"
  | "frequency"
  | "website"
  | "qr"
  | "shopping_list"
  | "drawing"
  | "passport"
  | "recording"
  | "ticket"
  | "invoice";

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  medium: ArtifactMedium;
  fields: Record<string, string>;
  lines: string[];
  image?: string;
  artifactRefs: string[];
}

export const KIND_LABEL: Record<EvidenceKind, string> = {
  receipt: "RECEIPT",
  road_sign: "SIGN",
  photograph: "PHOTO",
  weather: "WX",
  schedule: "SCHED",
  monument: "MON",
  poster: "POSTER",
  frequency: "FREQ",
  website: "HTTP",
  qr: "QR",
  shopping_list: "LIST",
  drawing: "DRAW",
  passport: "PASSPORT",
  recording: "AUDIO",
  ticket: "TICKET",
  invoice: "INV",
};
