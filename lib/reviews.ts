import 'server-only';
import { db } from './supabase/admin';

/** Days after a paid lead before the customer gets the review e-mail. */
export const REVIEW_AFTER_DAYS = 5;

export type Rating = { avg: number; count: number };

/** Average stars and number of published reviews per painter. */
export async function ratingsFor(painterIds: string[]): Promise<Map<string, Rating>> {
  const out = new Map<string, Rating>();
  const ids = Array.from(new Set(painterIds.filter(Boolean)));
  if (!ids.length) return out;
  const { data } = await db().from('reviews').select('painter_id, rating').in('painter_id', ids).eq('status', 'published');
  for (const r of data ?? []) {
    const cur = out.get(r.painter_id) ?? { avg: 0, count: 0 };
    cur.avg = (cur.avg * cur.count + r.rating) / (cur.count + 1);
    cur.count += 1;
    out.set(r.painter_id, cur);
  }
  return out;
}
