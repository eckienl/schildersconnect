import 'server-only';
import { db } from './supabase/admin';
import { LOG_KINDS, LOG_PERIODS, type LogFilter, type LogRow } from './securityLogKinds';

export const LOG_PER_PAGE = 20;
/** Older entries are removed by the daily cron: long enough to investigate, not longer than needed (privacy law). */
export const LOG_KEEP_DAYS = 365;
const EXPORT_MAX = 50_000;

function filtered(q: any, f: LogFilter) {
  const kind = LOG_KINDS.find((k) => k.id === f.soort);
  if (kind) q = q.in('action', kind.actions);
  const days = LOG_PERIODS.find((p) => p.id === f.periode)?.days ?? 30;
  q = q.gte('at', new Date(Date.now() - days * 864e5).toISOString());
  if (f.account) q = q.ilike('email', `%${f.account.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
  return q;
}

export async function logPage(f: LogFilter, page: number): Promise<{ rows: LogRow[]; total: number }> {
  const from = (page - 1) * LOG_PER_PAGE;
  const { count } = await filtered(db().from('security_log').select('id', { count: 'exact', head: true }), f);
  if (!count || from >= count) return { rows: [], total: count ?? 0 };
  const { data } = await filtered(db().from('security_log').select('*'), f).order('at', { ascending: false }).order('id', { ascending: false }).range(from, from + LOG_PER_PAGE - 1);
  return { rows: data ?? [], total: count };
}

/** Alarms and admin logins from an unknown device (column needs_attention) that nobody has ticked off yet. */
export async function openAttention(limit = 10): Promise<{ rows: LogRow[]; total: number }> {
  const { data, count } = await db().from('security_log').select('*', { count: 'exact' }).is('handled_at', null).eq('needs_attention', true).order('at', { ascending: false }).limit(limit);
  return { rows: (data ?? []) as LogRow[], total: count ?? 0 };
}

export async function countAttention() {
  const { count } = await db().from('security_log').select('id', { count: 'exact', head: true }).is('handled_at', null).eq('needs_attention', true);
  return count ?? 0;
}

/** All rows for the download, in blocks because the database returns at most 1,000 at a time. */
export async function logExport(f: LogFilter): Promise<LogRow[]> {
  const all: LogRow[] = [];
  let before: number | null = null;
  while (all.length < EXPORT_MAX) {
    let q = filtered(db().from('security_log').select('*'), f).order('id', { ascending: false }).limit(1000);
    if (before !== null) q = q.lt('id', before);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    if (!data?.length) break;
    all.push(...data);
    before = data[data.length - 1].id;
  }
  return all;
}

export async function removeOldLog() {
  const { count } = await db().from('security_log').delete({ count: 'exact' }).lt('at', new Date(Date.now() - LOG_KEEP_DAYS * 864e5).toISOString());
  return count ?? 0;
}
