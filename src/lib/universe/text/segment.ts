import type { EntityPhrase } from "./entity-index";

export interface TextSegment {
  text: string;
  entityId?: string;
}

export function segmentText(body: string, index: EntityPhrase[]): TextSegment[] {
  if (!body.trim()) return [{ text: body }];

  const lower = body.toLowerCase();
  const matches: { start: number; end: number; entityId: string }[] = [];

  for (const { phrase, entityId } of index) {
    const p = phrase.toLowerCase();
    if (p.length < 3) continue;
    let from = 0;
    while (from < lower.length) {
      const at = lower.indexOf(p, from);
      if (at === -1) break;
      const end = at + p.length;
      const boundaryOk =
        (at === 0 || !/\w/.test(lower[at - 1])) &&
        (end === lower.length || !/\w/.test(lower[end]));
      if (boundaryOk) {
        matches.push({ start: at, end, entityId });
      }
      from = at + 1;
    }
  }

  matches.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));

  const taken: { start: number; end: number; entityId: string }[] = [];
  for (const m of matches) {
    if (taken.some((t) => m.start < t.end && m.end > t.start)) continue;
    taken.push(m);
  }
  taken.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const m of taken) {
    if (m.start > cursor) {
      segments.push({ text: body.slice(cursor, m.start) });
    }
    segments.push({
      text: body.slice(m.start, m.end),
      entityId: m.entityId,
    });
    cursor = m.end;
  }
  if (cursor < body.length) {
    segments.push({ text: body.slice(cursor) });
  }

  return segments.length ? segments : [{ text: body }];
}
