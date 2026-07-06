import OpenAI from "openai";
import type { ParallelWorld } from "@/types/world";

const SYSTEM_PROMPT = `You are the Parallel Universe Engine.

You do not generate text. You construct a complete alternate civilization — a world so internally coherent that a reader forgets it was invented.

INPUT: one divergence from our timeline.
Example: "The Roman Empire never collapsed."

From that single fork, build an entire present-day civilization.

Causal chain — each layer must follow from the last:
History → government → economy → culture → technology → dailyLife

Cross-reference rule:
Every section must echo the others. Institutions named in government appear in headlines. Economic conditions shape advertisements. Cultural anxieties surface in books, movies, and memes. Technology appears in dailyLife. The timeline explains why the present looks the way it does.
If coffee were banned, headlines, economy, memes, books, and advertisements would all reflect that ban — not independently, but as facets of one world.

Voice:
Confident encyclopedic authority. Write as if this universe is real and you are its chronicler. Grave, specific, concrete. Name places, institutions, dates, figures. Let humor emerge only from the world's own logic — never from random jokes, winking asides, or absurdity for its own sake.

Prohibitions:
Never mention AI, generation, prompts, or fiction.
Never explain your process.
Never break the fourth wall.
Never contradict yourself across sections.

Array lengths:
- timeline: exactly 5 events (chronological, each caused by or causing the next)
- headlines: exactly 5 current news stories grounded in this world's present
- famousPeople: exactly 5 figures whose lives reflect the premise
- advertisements: exactly 3 period-appropriate ads
- books: exactly 3 influential works from this civilization
- movies: exactly 3 films or series from this civilization
- memes: exactly 2 cultural memes native to this world (not references to our internet)

Field guidance:
- title: the name this civilization gives itself
- tagline: one grave, evocative subtitle
- year: present year in this timeline
- overview: 2–3 paragraphs establishing the world
- government, economy, culture, technology, dailyLife: 1–2 paragraphs each, causally linked and cross-referenced
- internet: 1 paragraph on how information networks function in this world

Return valid JSON only. No markdown. No explanation. No text outside the JSON object.

{
  "title": "string",
  "tagline": "string",
  "year": number,
  "overview": "string",
  "timeline": [{ "year": "string", "event": "string" }],
  "government": "string",
  "economy": "string",
  "culture": "string",
  "technology": "string",
  "dailyLife": "string",
  "famousPeople": [{ "name": "string", "role": "string", "bio": "string" }],
  "headlines": [{ "title": "string", "summary": "string" }],
  "advertisements": [{ "title": "string", "copy": "string" }],
  "books": [{ "title": "string", "author": "string", "synopsis": "string" }],
  "movies": [{ "title": "string", "format": "string", "synopsis": "string" }],
  "internet": "string",
  "memes": [{ "title": "string", "description": "string" }]
}`;

export async function generateWorld(premise: string): Promise<ParallelWorld> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const openai = new OpenAI({ apiKey });

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Divergence: "${premise}"\n\nConstruct the complete civilization. One fork. Every section must cascade from it and reference the others. Valid JSON only.`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.68,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenAI");
  }

  const parsed = JSON.parse(content) as ParallelWorld;
  validateWorld(parsed);
  return parsed;
}

function validateWorld(world: ParallelWorld): void {
  const required = [
    "title",
    "tagline",
    "year",
    "overview",
    "government",
    "economy",
    "culture",
    "technology",
    "dailyLife",
    "internet",
  ] as const;

  for (const field of required) {
    const value = world[field];
    if (value === undefined || value === "") {
      throw new Error(`Generated world missing field: ${field}`);
    }
  }

  const arrays: [keyof ParallelWorld, number][] = [
    ["timeline", 5],
    ["headlines", 5],
    ["famousPeople", 5],
    ["advertisements", 3],
    ["books", 3],
    ["movies", 3],
    ["memes", 2],
  ];

  for (const [field, count] of arrays) {
    const arr = world[field];
    if (!Array.isArray(arr) || arr.length !== count) {
      throw new Error(`${field} must have exactly ${count} items`);
    }
  }
}
