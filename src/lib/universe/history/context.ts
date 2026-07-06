import type { WorldPreview } from "@/types/world";
import type { Era, HistoricalRecord, Scar } from "./types";

export function seedFromWorld(world: WorldPreview): number {
  let h = world.year | 0;
  const text = `${world.premise}|${world.title}|${world.tagline}`;
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
  }
  return Math.abs(h) || 1;
}

export class SimulationContext {
  readonly seed: number;
  readonly presentYear: number;
  readonly records: HistoricalRecord[] = [];
  readonly scars: Scar[] = [];
  readonly ledger = new Map<string, HistoricalRecord>();
  private rng: number;

  constructor(
    readonly world: WorldPreview,
    seed: number
  ) {
    this.seed = seed;
    this.presentYear = world.year;
    this.rng = seed;
  }

  rand(): number {
    this.rng = (Math.imul(this.rng, 48271)) % 2147483647;
    return this.rng;
  }

  pick<T>(items: T[]): T {
    return items[this.rand() % items.length];
  }

  add(
    era: Era,
    year: number,
    kind: HistoricalRecord["kind"],
    title: string,
    summary: string,
    parents: string[]
  ): string {
    const id = `hist/${era}/${this.records.length}`;
    const record: HistoricalRecord = {
      id,
      era,
      year,
      kind,
      title,
      summary,
      parents: [...parents],
    };
    this.records.push(record);
    this.ledger.set(id, record);
    return id;
  }

  scar(
    type: Scar["type"],
    title: string,
    summary: string,
    fromRecordId: string,
    year: number
  ): string {
    const id = `scar/${this.scars.length}`;
    this.scars.push({ id, type, title, summary, fromRecordId, year });
    return id;
  }

  excerpt(text: string, max = 140): string {
    const t = text.trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    const last = cut.lastIndexOf(" ");
    return `${cut.slice(0, last > 0 ? last : max)}…`;
  }
}
