/** Year/month filter shared by the portals: parses ?jaar=&maand= and gives a date range. */
export const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

export function parsePeriod(sp: { jaar?: string; maand?: string }) {
  const year = /^\d{4}$/.test(sp.jaar ?? '') ? Number(sp.jaar) : null;
  const month = year && /^(1[0-2]|[1-9])$/.test(sp.maand ?? '') ? Number(sp.maand) : null;
  if (!year) return { year: null, month: null, from: null as string | null, to: null as string | null, label: 'Alles' };
  const from = new Date(Date.UTC(year, month ? month - 1 : 0, 1)).toISOString();
  const to = new Date(Date.UTC(month ? year : year + 1, month ? month : 0, 1)).toISOString();
  return { year, month, from, to, label: month ? `${MONTHS[month - 1]} ${year}` : String(year) };
}

/** Years from the first year with data up to now, newest first. */
export function yearsSince(first: string | null | undefined) {
  const now = new Date().getFullYear();
  const start = first ? Math.min(new Date(first).getFullYear(), now) : now;
  return Array.from({ length: now - start + 1 }, (_, i) => now - i);
}
