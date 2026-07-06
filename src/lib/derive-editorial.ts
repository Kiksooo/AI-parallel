import type { WorldPreview } from "@/types/world";

const MEDIA_TYPES = ["Limited Series", "Documentary", "Feature Film"] as const;

/** Frontend-only: reframes existing headlines as broadcast culture. */
export function deriveMediaFeatures(world: WorldPreview) {
  return world.headlines.slice(0, 3).map((item, i) => ({
    type: MEDIA_TYPES[i] ?? "Feature Film",
    title: item.title,
    summary: item.summary,
  }));
}

/** Frontend-only: reframes notable figures as literary works. */
export function deriveBooks(world: WorldPreview) {
  return world.famous_people.slice(0, 3).map((person) => ({
    title: person.role.toLowerCase().includes("author")
      ? `Works of ${person.name}`
      : `${person.name}: ${person.role}`,
    synopsis: person.bio,
  }));
}

export function overviewLead(overview: string, maxChars = 320): string {
  if (overview.length <= maxChars) return overview;
  const cut = overview.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxChars)}…`;
}
