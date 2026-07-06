import type { WorldPreview } from "@/types/world";
import type { EntityGraph } from "./types";
import { excerpt, rotate, slugify } from "./graph-mutations";

export interface TodayItem {
  entityId: string;
  headline: string;
  dek?: string;
  meta?: string;
  live?: boolean;
}

export interface TodaySection {
  title: string;
  items: TodayItem[];
}

export interface TodayFeed {
  greeting: string;
  dateLabel: string;
  worldTitle: string;
  tagline: string;
  year: number;
  pulse: number;
  entityCount: number;
  lead: TodayItem;
  weather: TodayItem;
  markets: TodayItem;
  sections: TodaySection[];
}

export function buildTodayFeed(
  world: WorldPreview,
  graph: EntityGraph,
  pulse = 0,
): TodayFeed {
  const dateLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const headlineIdx = pulse % Math.max(world.headlines.length, 1);
  const leadHeadline = world.headlines[headlineIdx];

  const lead = leadHeadline
    ? {
        entityId: `news/${headlineIdx}`,
        headline: leadHeadline.title,
        dek: leadHeadline.summary,
        meta: pulse > 0 ? "Updated lead" : "Lead story",
        live: pulse > 0,
      }
    : {
        entityId: "world",
        headline: world.title,
        dek: world.tagline,
        meta: "Today",
      };

  const weather = {
    entityId: "city/coastal",
    headline: excerpt(world.dailyLife.split(/[.!?]/)[0] ?? world.dailyLife, 80),
    dek: "Conditions shifting through the morning",
    meta: "Weather",
    live: pulse % 3 === 0,
  };

  const markets = {
    entityId: "system/economy",
    headline: excerpt(world.economy.split(/[.!?]/)[0] ?? world.economy, 90),
    dek: `Bell ${pulse % 2 === 0 ? "opens higher" : "trading volatile"}`,
    meta: "Markets",
    live: true,
  };

  const pulseItems: TodayItem[] = Object.values(graph.entities)
    .filter((e) => e.id.startsWith("pulse/"))
    .slice(-4)
    .map((e) => ({
      entityId: e.id,
      headline: e.title,
      dek: e.summary,
      meta: "Breaking",
      live: true,
    }));

  const allSections: TodaySection[] = [
    {
      title: "Breaking now",
      items: pulseItems,
    },
    {
      title: "Trending",
      items: rotate(
        world.headlines.map((h, i) => ({
          entityId: `news/${i}`,
          headline: h.title,
          dek: h.summary,
          meta: "Rising",
        })),
        pulse,
        world.headlines.length
      ),
    },
    {
      title: "Politics shifting",
      items: [
        {
          entityId: "election/national",
          headline: `Election ${world.year} enters decisive phase`,
          dek: excerpt(world.government, 120),
          meta: "Election",
          live: true,
        },
        ...world.headlines.slice(0, 3).map((h, i) => ({
          entityId: `scandal/${i}`,
          headline: `Fallout: ${h.title}`,
          dek: h.summary,
          meta: "Politics",
        })),
      ],
    },
    {
      title: "Conversations",
      items: world.memes.map((m, i) => ({
        entityId: `meme/${i}`,
        headline: m.title,
        dek: m.description,
        meta: "Talking about",
      })),
    },
    {
      title: "In theaters",
      items: world.movies.map((m, i) => ({
        entityId: `movie/${i}`,
        headline: m.title,
        dek: m.synopsis,
        meta: m.format,
      })),
    },
    {
      title: "Songs & culture",
      items: [
        {
          entityId: "sport/season",
          headline: "Championship season reaches climax",
          dek: excerpt(world.culture, 120),
          meta: "Sports",
        },
        ...world.books.map((b, i) => ({
          entityId: `book/${i}`,
          headline: b.title,
          dek: b.synopsis,
          meta: b.author,
        })),
      ],
    },
    {
      title: "People",
      items: world.famousPeople.map((p) => ({
        entityId: `person/${slugify(p.name)}`,
        headline: p.name,
        dek: excerpt(p.bio, 100),
        meta: p.role,
      })),
    },
    {
      title: "Discoveries & inventions",
      items: [
        {
          entityId: "discovery/latest",
          headline: "New invention announced",
          dek: excerpt(world.technology, 140),
          meta: "Science",
          live: true,
        },
        {
          entityId: "system/technology",
          headline: excerpt(world.technology.split(/[.!?]/)[0] ?? world.technology, 90),
          dek: excerpt(world.technology, 140),
          meta: "Technology",
        },
      ],
    },
    {
      title: "Conflicts",
      items: [
        {
          entityId: "conflict/border",
          headline: "Tensions escalate at the border",
          dek: excerpt(world.headlines[0]?.summary ?? world.government, 140),
          meta: "Conflict",
          live: true,
        },
      ],
    },
    {
      title: "Social pulse",
      items: [
        {
          entityId: "system/internet",
          headline: "What's spreading on the network",
          dek: excerpt(world.internet, 140),
          meta: "Network",
        },
        ...world.memes.map((m, i) => ({
          entityId: `meme/${i}`,
          headline: m.title,
          dek: m.description,
          meta: "Trending",
        })),
      ],
    },
    {
      title: "Festivals & faith",
      items: [
        {
          entityId: "city/cultural",
          headline: excerpt(world.culture.split(/[.!?]/)[0] ?? world.culture, 90),
          dek: excerpt(world.culture, 140),
          meta: "Culture",
        },
        {
          entityId: "religion/primary",
          headline: "Faith communities gather",
          dek: excerpt(world.culture, 120),
          meta: "Religion",
        },
      ],
    },
    {
      title: "Sponsored",
      items: world.advertisements.map((a, i) => ({
        entityId: `advertisement/${i}`,
        headline: a.title,
        dek: a.copy,
        meta: "Ad",
      })),
    },
  ];

  const sections = rotate(
    allSections.filter((s) => s.items.length > 0),
    pulse,
    allSections.length
  );

  return {
    greeting: `Good morning. You are in ${world.title}. The world is awake.`,
    dateLabel,
    worldTitle: world.title,
    tagline: world.tagline,
    year: world.year,
    pulse,
    entityCount: Object.keys(graph.entities).length,
    lead,
    weather,
    markets,
    sections,
  };
}
