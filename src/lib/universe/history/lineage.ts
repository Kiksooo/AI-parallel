import type { CivilizationChronicle, HistoricalRecord, Scar } from "./types";

/** Internal lineage index. Never shown to the explorer. */
export class LineageStore {
  private byEntity = new Map<string, HistoricalRecord[]>();
  private scarsByEntity = new Map<string, Scar[]>();

  constructor(chronicle: CivilizationChronicle) {
    for (const record of chronicle.records) {
      if (!record.entityId) continue;
      const chain = this.ancestryChain(record, chronicle);
      this.byEntity.set(record.entityId, chain);
    }

    for (const scar of chronicle.scars) {
      const record = chronicle.ledger.get(scar.fromRecordId);
      const entityId = record?.entityId;
      if (!entityId) continue;
      const list = this.scarsByEntity.get(entityId) ?? [];
      list.push(scar);
      this.scarsByEntity.set(entityId, list);
    }
  }

  ancestry(entityId: string): HistoricalRecord[] {
    return this.byEntity.get(entityId) ?? [];
  }

  scars(entityId: string): Scar[] {
    return this.scarsByEntity.get(entityId) ?? [];
  }

  /** What happened N years before present? */
  atYear(chronicle: CivilizationChronicle, targetYear: number): HistoricalRecord[] {
    return chronicle.records.filter(
      (r) => r.year <= targetYear && r.year >= targetYear - 50
    );
  }

  /** Engine can answer even if nobody asks. */
  explain(entityId: string): string[] {
    const chain = this.ancestry(entityId);
    if (!chain.length) return [];

    const lines: string[] = [];
    for (const record of chain.slice(0, 6)) {
      lines.push(`${record.year}: ${record.title} — ${record.summary.slice(0, 90)}`);
    }

    const scars = this.scars(entityId);
    for (const scar of scars.slice(0, 2)) {
      lines.push(`Still visible: ${scar.title}. ${scar.summary.slice(0, 70)}`);
    }

    return lines;
  }

  scarFragment(entityId: string): string | null {
    const scars = this.scars(entityId);
    if (!scars.length) return null;
    const scar = scars[0];
    return `An old layer shows through — ${scar.title.toLowerCase()}.`;
  }

  private ancestryChain(
    record: HistoricalRecord,
    chronicle: CivilizationChronicle
  ): HistoricalRecord[] {
    const chain: HistoricalRecord[] = [record];
    const seen = new Set<string>([record.id]);

    const frontier = [...record.parents];
    while (frontier.length && chain.length < 12) {
      const pid = frontier.shift()!;
      if (seen.has(pid)) continue;
      seen.add(pid);
      const parent = chronicle.ledger.get(pid);
      if (!parent) continue;
      chain.push(parent);
      frontier.push(...parent.parents);
    }

    return chain.sort((a, b) => a.year - b.year);
  }
}
