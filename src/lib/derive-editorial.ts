export function overviewLead(overview: string, maxChars = 320): string {
  if (overview.length <= maxChars) return overview;
  const cut = overview.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxChars)}…`;
}
