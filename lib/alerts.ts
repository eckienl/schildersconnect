import 'server-only';
import { db } from './supabase/admin';
import { PAY_WINDOW_HOURS, leadPriceText } from './config';

export type AlertItem = { label: string; detail: string; href: string; action: string };
/** One banner per area. With several items it lists them, one row each, so ten choices never become ten banners. */
export type Alert = { tone: 'orange' | 'navy'; title: string; text: string; items: AlertItem[] };

function timeLeft(selectedAt: string | null) {
  const end = new Date(selectedAt ?? Date.now()).getTime() + PAY_WINDOW_HOURS * 3600_000;
  const h = Math.max(0, Math.round((end - Date.now()) / 3600_000));
  return h >= 1 ? `nog ${h} uur` : 'minder dan een uur';
}

/** What needs the person's attention right now, shown at the top of every screen of their area. */
export async function alertsFor(view: 'klant' | 'schilder' | 'admin', userId: string): Promise<Alert[]> {
  const client = db();
  if (view === 'schilder') {
    const { data } = await client
      .from('responses')
      .select('id, job_id, selected_at, jobs(title, city)')
      .eq('painter_id', userId)
      .eq('status', 'awaiting_payment')
      .order('selected_at', { ascending: true });
    const rows = data ?? [];
    if (!rows.length) return [];
    const items = rows.map((r: any) => ({
      label: `${r.jobs?.title ?? 'Klus'}, ${r.jobs?.city ?? ''}`.replace(/, $/, ''),
      detail: `Bevestig binnen ${timeLeft(r.selected_at)}`,
      href: `/schilder/klus/${r.job_id}`,
      action: 'Bevestigen en betalen',
    }));
    return [{
      tone: 'orange',
      title: rows.length === 1 ? 'De klant kiest jou!' : `${rows.length} klanten kiezen jou!`,
      text: `Bevestig met iDEAL (${leadPriceText()} per lead) en je krijgt direct de contactgegevens. Doe je dat niet op tijd, dan vervalt de keuze zonder kosten.`,
      items,
    }];
  }
  if (view === 'klant') {
    const { data: jobs } = await client.from('jobs').select('id, title').eq('customer_id', userId).neq('status', 'removed').is('customer_deleted_at', null);
    const ids = (jobs ?? []).map((j: any) => j.id);
    if (!ids.length) return [];
    const { data } = await client.from('responses').select('job_id').in('job_id', ids).eq('status', 'sent').is('customer_seen_at', null);
    const perJob = new Map<string, number>();
    (data ?? []).forEach((r: any) => perJob.set(r.job_id, (perJob.get(r.job_id) ?? 0) + 1));
    if (!perJob.size) return [];
    const total = [...perJob.values()].reduce((a, b) => a + b, 0);
    const items = [...perJob].map(([jobId, n]) => ({
      label: (jobs ?? []).find((j: any) => j.id === jobId)?.title ?? 'Je klus',
      detail: n === 1 ? '1 nieuwe reactie' : `${n} nieuwe reacties`,
      href: `/account/klus/${jobId}`,
      action: 'Bekijken',
    }));
    return [{
      tone: 'navy',
      title: total === 1 ? 'Nieuwe reactie op je klus' : `${total} nieuwe reacties`,
      text: 'Bekijk het bericht en de prijsindicatie, en kies of je met een schilder verder wilt.',
      items,
    }];
  }
  return [];
}

/** Count of reactions the customer has not opened yet, for the menu badge. */
export async function unseenReactions(userId: string) {
  const client = db();
  const { data: jobs } = await client.from('jobs').select('id').eq('customer_id', userId).neq('status', 'removed').is('customer_deleted_at', null);
  const ids = (jobs ?? []).map((j: any) => j.id);
  if (!ids.length) return 0;
  const { count } = await client.from('responses').select('id', { count: 'exact', head: true }).in('job_id', ids).eq('status', 'sent').is('customer_seen_at', null);
  return count ?? 0;
}
