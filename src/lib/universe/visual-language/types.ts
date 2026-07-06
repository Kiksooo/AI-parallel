export type PrintingMethod =
  | "letterpress"
  | "offset"
  | "mimeograph"
  | "dot_matrix"
  | "lithograph";

export type PhotographyStyle =
  | "gelatin_silver"
  | "sepia"
  | "cool_archive"
  | "harsh_flash"
  | "faded_color";

export type PaperStock =
  | "rag"
  | "newsprint"
  | "thermal"
  | "parchment"
  | "cardstock"
  | "ration";

export type ArchiveConvention =
  | "continental"
  | "imperial"
  | "republican"
  | "theocratic"
  | "industrial";

export interface CulturalMaterialLanguage {
  id: string;
  era: string;
  printing: PrintingMethod;
  photography: PhotographyStyle;
  paper: PaperStock;
  archive: ArchiveConvention;
  /** Primary ink (hex) */
  ink: string;
  inkMuted: string;
  paperColor: string;
  paperWarm: string;
  accent: string;
  seal: string;
  border: string;
  borderStrong: string;
  photoHue: number;
  photoWarmth: number;
  coinLight: string;
  coinDark: string;
  voidColor: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  fontHand: string;
  trackingTight: string;
  trackingWide: string;
  inkBleed: string;
  paperGrain: number;
}

export type MaterialCssVars = Record<string, string>;
