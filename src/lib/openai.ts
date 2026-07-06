import OpenAI from "openai";
import type { ParallelWorld } from "@/types/world";

const SYSTEM_PROMPT = `You are the chief editor of "Parallel Earth" — a satirical alternate-universe encyclopedia and newspaper.

Given a divergence premise, generate one complete, internally consistent parallel world. All content must be clearly fictional and satirical. Never present anything as real news or factual history.

Tone: serious editorial voice covering an absurd reality — like The Economist reporting from another dimension.

Requirements:
- headlines: exactly 5 current news items
- timeline: exactly 5 pivotal historical events (with year labels)
- famous_people: exactly 5 notable figures from this world
- fictional_ads: exactly 3 humorous advertisements
- current_year: a plausible present year in this timeline
- overview: 2–3 rich paragraphs
- government, economy, culture, technology, daily_life: 1–2 paragraphs each
- meme_of_the_day: a short description of a fictional internet meme from this world

Respond with valid JSON only:
{
  "title": "string — evocative name for this parallel Earth",
  "tagline": "string — one witty subtitle",
  "overview": "string",
  "current_year": number,
  "headlines": [{ "title": "string", "summary": "string" }],
  "timeline": [{ "year": "string", "event": "string" }],
  "famous_people": [{ "name": "string", "role": "string", "bio": "string" }],
  "government": "string",
  "economy": "string",
  "culture": "string",
  "technology": "string",
  "daily_life": "string",
  "fictional_ads": [{ "title": "string", "copy": "string" }],
  "meme_of_the_day": "string"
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
        content: `Generate a parallel Earth for this premise: "${premise}"`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.85,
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
    "overview",
    "current_year",
    "government",
    "economy",
    "culture",
    "technology",
    "daily_life",
    "meme_of_the_day",
  ] as const;

  for (const field of required) {
    if (world[field] === undefined || world[field] === "") {
      throw new Error(`Generated world missing field: ${field}`);
    }
  }

  const arrays: [keyof ParallelWorld, number][] = [
    ["headlines", 5],
    ["timeline", 5],
    ["famous_people", 5],
    ["fictional_ads", 3],
  ];

  for (const [field, count] of arrays) {
    const arr = world[field];
    if (!Array.isArray(arr) || arr.length !== count) {
      throw new Error(`${field} must have exactly ${count} items`);
    }
  }
}
