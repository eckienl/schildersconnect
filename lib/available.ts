import { db } from '@/lib/supabase/admin';

export const JOBS_PER_PAGE = 20;

export type AvailableFilter = { region?: string | null; type?: string | null };

/** Count of open jobs this painter can still respond to (same rules as the list). */
export async function availableCount(painterId: string, f: AvailableFilter = {}): Promise<number> {
  const { data, error } = await db().rpc('painter_available_count', {
    p_painter: painterId, p_region: f.region ?? null, p_type: f.type ?? null,
  });
  if (error) throw error;
  return Number(data ?? 0);
}

/** One page of available jobs, newest first, plus the total for these filters. */
export async function availableJobs(painterId: string, f: AvailableFilter = {}, page = 1, perPage = JOBS_PER_PAGE) {
  const { data, error } = await db().rpc('painter_available_jobs', {
    p_painter: painterId, p_region: f.region ?? null, p_type: f.type ?? null,
    p_limit: perPage, p_offset: (Math.max(1, page) - 1) * perPage,
  });
  if (error) throw error;
  const rows = (data ?? []) as any[];
  const total = rows.length ? Number(rows[0].total_count) : page > 1 ? await availableCount(painterId, f) : 0;
  const jobs = rows.map((r) => ({ ...r, responses: [{ count: Number(r.response_count) }] }));
  return { jobs, total };
}
