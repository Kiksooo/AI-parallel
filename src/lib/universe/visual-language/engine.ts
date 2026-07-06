import type { WorldPreview } from "@/types/world";
import { hashStr, pick } from "@/lib/universe/artifacts/context";
import type {
  ArchiveConvention,
  CulturalMaterialLanguage,
  MaterialCssVars,
  PaperStock,
  PhotographyStyle,
  PrintingMethod,
} from "./types";

const DISPLAY_FONTS = [
  'var(--font-playfair), "Playfair Display", Georgia, serif',
  'var(--font-body-serif), Georgia, "Times New Roman", serif',
  'var(--font-geist-sans), system-ui, sans-serif',
];

const BODY_FONTS = [
  'var(--font-body-serif), Georgia, serif',
  'var(--font-geist-sans), system-ui, sans-serif',
];

const MONO_FONTS = [
  'var(--font-geist-mono), ui-monospace, monospace',
];

const HAND_FONTS = [
  'var(--font-body-serif), Georgia, serif',
  '"Palatino Linotype", Palatino, serif',
];

/**
 * Every civilization owns one material language.
 * Compiled once at universe creation — all objects inherit it.
 */
export class VisualLanguageEngine {
  static compile(world: WorldPreview): CulturalMaterialLanguage {
    const seed = hashStr(`${world.premise}|${world.title}|${world.year}`);
    const corpus = [
      world.culture,
      world.government,
      world.economy,
      world.technology,
      world.dailyLife,
      world.overview,
    ]
      .join(" ")
      .toLowerCase();

    const printing = inferPrinting(world.year, corpus, seed);
    const photography = inferPhotography(corpus, seed);
    const paper = inferPaper(corpus, seed);
    const archive = inferArchive(corpus, seed);
    const palette = inferPalette(corpus, seed, archive);

    const era =
      world.year < 1910
        ? "prewar"
        : world.year < 1946
          ? "midcentury"
          : world.year < 1990
            ? "late"
            : "contemporary";

    return {
      id: `vl/${seed % 99999}`,
      era,
      printing,
      photography,
      paper,
      archive,
      ink: palette.ink,
      inkMuted: palette.inkMuted,
      paperColor: palette.paper,
      paperWarm: palette.paperWarm,
      accent: palette.accent,
      seal: palette.seal,
      border: palette.border,
      borderStrong: palette.borderStrong,
      photoHue: palette.hue,
      photoWarmth: palette.warmth,
      coinLight: palette.coinLight,
      coinDark: palette.coinDark,
      voidColor: palette.voidColor,
      fontDisplay: pick(DISPLAY_FONTS, seed),
      fontBody: pick(BODY_FONTS, seed + 3),
      fontMono: MONO_FONTS[0],
      fontHand: pick(HAND_FONTS, seed + 7),
      trackingTight: printing === "letterpress" ? "0.14em" : "0.06em",
      trackingWide: archive === "imperial" ? "0.22em" : "0.1em",
      inkBleed:
        printing === "mimeograph"
          ? "0 0 0.4px var(--c-ink-muted)"
          : printing === "dot_matrix"
            ? "0 0.5px 0 var(--c-ink-muted)"
            : "none",
      paperGrain: paper === "newsprint" ? 0.12 : paper === "rag" ? 0.06 : 0.09,
    };
  }

  static toCssVars(lang: CulturalMaterialLanguage): MaterialCssVars {
    return {
      "--c-ink": lang.ink,
      "--c-ink-muted": lang.inkMuted,
      "--c-paper": lang.paperColor,
      "--c-paper-warm": lang.paperWarm,
      "--c-accent": lang.accent,
      "--c-seal": lang.seal,
      "--c-border": lang.border,
      "--c-border-strong": lang.borderStrong,
      "--c-photo-hue": String(lang.photoHue),
      "--c-photo-warmth": String(lang.photoWarmth),
      "--c-coin-light": lang.coinLight,
      "--c-coin-dark": lang.coinDark,
      "--c-void": lang.voidColor,
      "--c-font-display": lang.fontDisplay,
      "--c-font-body": lang.fontBody,
      "--c-font-mono": lang.fontMono,
      "--c-font-hand": lang.fontHand,
      "--c-tracking-tight": lang.trackingTight,
      "--c-tracking-wide": lang.trackingWide,
      "--c-ink-bleed": lang.inkBleed,
      "--c-paper-grain": String(lang.paperGrain),
    };
  }
}

function inferPrinting(
  year: number,
  corpus: string,
  seed: number
): PrintingMethod {
  if (/mimeograph|duplicator|underground press/.test(corpus)) return "mimeograph";
  if (/dot matrix|terminal|computer print/.test(corpus)) return "dot_matrix";
  if (/lithograph|poster art|propaganda/.test(corpus)) return "lithograph";
  if (year < 1925 || /letterpress|broadsheet|colonial/.test(corpus)) {
    return "letterpress";
  }
  if (year < 1985) return "offset";
  return pick<PrintingMethod>(
    ["offset", "dot_matrix", "lithograph"],
    seed
  );
}

function inferPhotography(corpus: string, seed: number): PhotographyStyle {
  if (/sepia|archival photograph|colonial photo/.test(corpus)) return "sepia";
  if (/surveillance|flash|police photo/.test(corpus)) return "harsh_flash";
  if (/color slide|kodachrome|magazine/.test(corpus)) return "faded_color";
  if (/cold|bureaucratic|passport/.test(corpus)) return "cool_archive";
  return pick<PhotographyStyle>(
    ["gelatin_silver", "sepia", "cool_archive"],
    seed
  );
}

function inferPaper(corpus: string, seed: number): PaperStock {
  if (/ration|wartime|shortage/.test(corpus)) return "ration";
  if (/receipt|thermal|ticket/.test(corpus)) return "thermal";
  if (/newspaper|broadsheet|tabloid/.test(corpus)) return "newsprint";
  if (/parchment|decree|religious|manuscript/.test(corpus)) return "parchment";
  if (/museum|archive|certificate/.test(corpus)) return "cardstock";
  return pick<PaperStock>(["rag", "newsprint", "cardstock"], seed);
}

function inferArchive(corpus: string, seed: number): ArchiveConvention {
  if (/empire|imperial|dynasty|throne/.test(corpus)) return "imperial";
  if (/republic|parliament|democracy|ballot/.test(corpus)) return "republican";
  if (/temple|church|sacred|theocracy/.test(corpus)) return "theocratic";
  if (/factory|industrial|steel|mine/.test(corpus)) return "industrial";
  return pick<ArchiveConvention>(
    ["continental", "republican", "imperial"],
    seed
  );
}

function inferPalette(
  corpus: string,
  seed: number,
  archive: ArchiveConvention
) {
  const hues: Record<ArchiveConvention, number> = {
    imperial: 38,
    republican: 210,
    theocratic: 280,
    industrial: 200,
    continental: 32,
  };
  const hue = (hues[archive] + (seed % 40) - 20 + 360) % 360;
  const warmth = /desert|sun|southern|coastal/.test(corpus) ? 18 : 0;

  const ink = hsl(hue, 22 + (seed % 12), 72);
  const inkMuted = hsl(hue, 14, 48);
  const paper = hsl(hue, warmth > 10 ? 28 : 12, 12 + (seed % 6));
  const paperWarm = hsl((hue + 20) % 360, 30, 16);
  const accent = hsl((hue + 140) % 360, 55, 52);
  const seal = hsl((hue + 350) % 360, 62, 42);
  const border = `hsla(${hue}, 18%, 55%, 0.22)`;
  const borderStrong = `hsla(${hue}, 35%, 50%, 0.45)`;
  const coinLight = hsl(hue, 35, 58);
  const coinDark = hsl(hue, 28, 28);
  const voidColor = hsl(hue, 18, 4);

  if (/oil|smoke|coal|soot/.test(corpus)) {
    return {
      hue: 210,
      warmth: 0,
      ink: "rgba(210, 215, 220, 0.78)",
      inkMuted: "rgba(160, 168, 175, 0.5)",
      paper: "rgba(22, 24, 28, 0.92)",
      paperWarm: "rgba(28, 30, 34, 0.95)",
      accent: "rgba(180, 100, 60, 0.75)",
      seal: "rgba(140, 50, 40, 0.85)",
      border: "rgba(255, 255, 255, 0.12)",
      borderStrong: "rgba(255, 255, 255, 0.28)",
      coinLight: "#7a7d82",
      coinDark: "#2a2c30",
      voidColor: "#08090c",
    };
  }

  return {
    hue,
    warmth,
    ink,
    inkMuted,
    paper,
    paperWarm,
    accent,
    seal,
    border,
    borderStrong,
    coinLight,
    coinDark,
    voidColor,
  };
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h} ${s}% ${l}%)`;
}

export const compileVisualLanguage = VisualLanguageEngine.compile;
export const materialCssVars = VisualLanguageEngine.toCssVars;
