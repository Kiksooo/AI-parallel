import type { ArtifactMedium } from "./types";
import type { CulturalMaterialLanguage } from "@/lib/universe/visual-language";
import { hashStr, type CulturalContext } from "./context";

export function renderArtifactImage(
  medium: ArtifactMedium,
  ctx: CulturalContext,
  artifactId: string,
  material: CulturalMaterialLanguage
): string {
  const seed = hashStr(`${artifactId}|img|${ctx.seed}`);
  const hue = material.photoHue;
  const hue2 = (hue + 40 + (seed % 80)) % 360;
  const warmth = material.photoWarmth;
  const title = escapeXml(ctx.anchor.title.slice(0, 28));
  const subtitle = escapeXml(
    (ctx.related[0]?.title ?? ctx.world.title).slice(0, 32)
  );
  const year = String(ctx.year);

  switch (medium) {
    case "photo":
    case "film_still":
    case "postcard":
      return polaroidSvg(title, subtitle, year, hue, warmth, seed, material);
    case "painting":
      return paintingSvg(title, hue, hue2, seed);
    case "poster":
    case "advertisement":
    case "missing_poster":
    case "cassette":
      return posterSvg(title, subtitle, year, hue, material);
    case "magazine":
      return magazineSvg(title, subtitle, year, hue, material);
    case "map":
    case "drawing":
    case "diagram":
      return mapSvg(title, hue, seed, material);
    case "satellite":
      return satelliteSvg(title, hue, seed);
    default:
      return archivalSvg(title, subtitle, medium, hue, material);
  }
}

function polaroidSvg(
  title: string,
  subtitle: string,
  year: string,
  hue: number,
  warmth: number,
  seed: number,
  material: CulturalMaterialLanguage
): string {
  const sat = material.photography === "sepia" ? 28 : 18;
  const light = material.photography === "harsh_flash" ? 28 : 14 + warmth;
  const band = 18 + (seed % 30);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" width="320" height="400">
  <rect width="320" height="400" fill="${material.voidColor}"/>
  <rect x="24" y="24" width="272" height="300" fill="hsl(${hue} ${sat}% ${light}%)"/>
  <rect x="24" y="24" width="272" height="${band}" fill="hsl(${hue} ${sat + 4}% ${light + 12}%)"/>
  <circle cx="${80 + (seed % 120)}" cy="${120 + (seed % 80)}" r="${30 + (seed % 20)}" fill="hsl(${hue} ${sat}% ${light + 8}%)" opacity="0.55"/>
  <rect x="40" y="340" width="240" height="2" fill="${material.border}"/>
  <text x="32" y="368" fill="${material.inkMuted}" font-family="Georgia, serif" font-size="11">${title}</text>
  <text x="32" y="386" fill="${material.inkMuted}" font-family="monospace" font-size="9">${subtitle} · ${year}</text>
</svg>`;
  return toDataUrl(svg);
}

function paintingSvg(
  title: string,
  hue: number,
  hue2: number,
  seed: number
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260">
  <rect width="320" height="260" fill="#121010"/>
  <rect x="16" y="16" width="288" height="200" fill="hsl(${hue} 28% 18%)"/>
  <rect x="40" y="48" width="120" height="90" fill="hsl(${hue2} 35% 32%)" opacity="0.7"/>
  <text x="20" y="244" fill="#6a6258" font-family="Georgia, serif" font-size="10" font-style="italic">${title}</text>
</svg>`;
  return toDataUrl(svg);
}

function posterSvg(
  title: string,
  subtitle: string,
  year: string,
  hue: number,
  material: CulturalMaterialLanguage
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 380" width="280" height="380">
  <rect width="280" height="380" fill="hsl(${hue} 42% 14%)"/>
  <rect x="0" y="0" width="280" height="8" fill="${material.accent}"/>
  <text x="20" y="120" fill="${material.ink}" font-family="system-ui, sans-serif" font-size="28" font-weight="700">${title}</text>
  <text x="20" y="160" fill="${material.inkMuted}" font-family="system-ui, sans-serif" font-size="12">${subtitle.toUpperCase()}</text>
  <text x="20" y="340" fill="${material.inkMuted}" font-family="monospace" font-size="10">${year}</text>
</svg>`;
  return toDataUrl(svg);
}

function magazineSvg(
  title: string,
  subtitle: string,
  year: string,
  hue: number,
  material: CulturalMaterialLanguage
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
  <rect width="300" height="400" fill="${material.paperColor}"/>
  <rect x="20" y="20" width="120" height="360" fill="hsl(${hue} 30% 22%)"/>
  <text x="150" y="360" fill="${material.inkMuted}" font-family="monospace" font-size="9">${subtitle} · ${year}</text>
</svg>`;
  return toDataUrl(svg);
}

function mapSvg(
  title: string,
  hue: number,
  seed: number,
  material: CulturalMaterialLanguage
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
  <rect width="320" height="240" fill="hsl(${hue} 20% 16%)"/>
  <path d="M 40 ${60 + (seed % 20)} L 120 40 L 200 ${80 + (seed % 30)} L 280 60 L 260 180 L 100 200 Z" fill="hsl(${hue} 25% 22%)" stroke="${material.borderStrong}"/>
  <text x="20" y="228" fill="${material.inkMuted}" font-family="monospace" font-size="10">${title}</text>
</svg>`;
  return toDataUrl(svg);
}

function satelliteSvg(title: string, hue: number, seed: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240">
  <rect width="320" height="240" fill="#040608"/>
  <rect x="20" y="20" width="280" height="200" fill="hsl(${hue} 35% 12%)"/>
  <circle cx="${120 + (seed % 80)}" cy="${80 + (seed % 40)}" r="24" fill="hsl(${hue} 20% 35%)" opacity="0.6"/>
  <text x="20" y="228" fill="#5a6a78" font-family="monospace" font-size="9">${title}</text>
</svg>`;
  return toDataUrl(svg);
}

function archivalSvg(
  title: string,
  subtitle: string,
  medium: string,
  hue: number,
  material: CulturalMaterialLanguage
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180" width="280" height="180">
  <rect width="280" height="180" fill="${material.paperColor}"/>
  <rect x="16" y="16" width="248" height="148" fill="hsl(${hue} 18% 14%)" stroke="${material.border}"/>
  <text x="28" y="88" fill="${material.inkMuted}" font-family="monospace" font-size="11">${medium.replace(/_/g, " ").toUpperCase()}</text>
  <text x="28" y="112" fill="${material.ink}" font-family="Georgia, serif" font-size="13">${title}</text>
</svg>`;
  return toDataUrl(svg);
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
