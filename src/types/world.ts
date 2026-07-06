export interface Headline {
  title: string;
  summary: string;
}

export interface TimelineEvent {
  year: string;
  event: string;
}

export interface FamousPerson {
  name: string;
  role: string;
  bio: string;
}

export interface FictionalAdvertisement {
  title: string;
  copy: string;
}

export interface ParallelWorld {
  title: string;
  tagline: string;
  overview: string;
  current_year: number;
  headlines: Headline[];
  timeline: TimelineEvent[];
  famous_people: FamousPerson[];
  government: string;
  economy: string;
  culture: string;
  technology: string;
  daily_life: string;
  fictional_ads: FictionalAdvertisement[];
  meme_of_the_day: string;
}

export interface WorldPreview extends ParallelWorld {
  premise: string;
}

export const WORLD_STORAGE_KEY = "parallel-earth-world";
