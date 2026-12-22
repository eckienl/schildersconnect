import 'server-only';
import { db } from './supabase/admin';
import { PAY_WINDOW_HOURS, leadPriceText } from './config';

export type Alert = { tone: 'orange' | 'navy'; title: string; text: string; href: string; action: string };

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
      .order('selected_at', { ascending: true })
      .limit(3);
    return (data ?? []).map((r: any) => ({
      tone: 'orange',
      title: 'De klant kiest jou!',
      text: `Voor “${r.jobs?.title ?? 'een klus'}” in ${r.jobs?.city ?? 'jouw regio'}. Bevestig binnen ${timeLeft(r.selected_at)} met iDEAL (${leadPriceText()}) en je krijgt direct de contactgegevens.`,
      href: `/schilder/klus/${r.job_id}`,
      action: 'Bevestigen en betalen',
    }));
  }
  if (view === 'klant') {
    const { data: jobs } = await client.from('jobs').select('id, title').eq('customer_id', userId).neq('status', 'removed');
    const ids = (jobs ?? []).map((j: any) => j.id);
    if (!ids.length) return [];
    const { data } = await client.from('responses').select('job_id').in('job_id', ids).eq('status', 'sent').is('customer_seen_at', null);
    const perJob = new Map<string, number>();
    (data ?? []).forEach((r: any) => perJob.set(r.job_id, (perJob.get(r.job_id) ?? 0) + 1));
    return [...perJob].slice(0, 3).map(([jobId, n]) => ({
      tone: 'navy',
      title: n === 1 ? 'Nieuwe reactie op je klus' : `${n} nieuwe reacties op je klus`,
      text: `Voor “${(jobs ?? []).find((j: any) => j.id === jobId)?.title ?? 'je klus'}”. Bekijk het bericht en de prijsindicatie, en kies of je met deze schilder verder wilt.`,
      href: `/account/klus/${jobId}`,
      action: n === 1 ? 'Bekijk de reactie' : 'Bekijk de reacties',
    }));
  }
  return [];
}

/** Count of reactions the customer has not opened yet, for the menu badge. */
export async function unseenReactions(userId: string) {
  const client = db();
  const { data: jobs } = await client.from('jobs').select('id').eq('customer_id', userId).neq('status', 'removed');
  const ids = (jobs ?? []).map((j: any) => j.id);
  if (!ids.length) return 0;
  const { count } = await client.from('responses').select('id', { count: 'exact', head: true }).in('job_id', ids).eq('status', 'sent').is('customer_seen_at', null);
  return count ?? 0;
}
