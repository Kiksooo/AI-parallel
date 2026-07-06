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

export interface Advertisement {
  title: string;
  copy: string;
}

export interface Book {
  title: string;
  author: string;
  synopsis: string;
}

export interface Movie {
  title: string;
  format: string;
  synopsis: string;
}

export interface Meme {
  title: string;
  description: string;
}

export interface ParallelWorld {
  title: string;
  tagline: string;
  year: number;
  overview: string;
  timeline: TimelineEvent[];
  government: string;
  economy: string;
  culture: string;
  technology: string;
  dailyLife: string;
  famousPeople: FamousPerson[];
  headlines: Headline[];
  advertisements: Advertisement[];
  books: Book[];
  movies: Movie[];
  internet: string;
  memes: Meme[];
}

export interface WorldPreview extends ParallelWorld {
  premise: string;
}

export const WORLD_STORAGE_KEY = "parallel-earth-world";
