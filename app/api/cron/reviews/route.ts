import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase/admin';
import { sendMail } from '@/lib/mail';
import { REVIEW_AFTER_DAYS } from '@/lib/reviews';
import { removeOldJobs } from '@/lib/cleanup';
import { removeOldLog } from '@/lib/securityLog';

export const dynamic = 'force-dynamic';

/**
 * Runs once a day (vercel.json). Leads paid at least REVIEW_AFTER_DAYS ago get one review e-mail to the customer.
 * Also clears security log entries older than a year, and jobs that closed two years ago.
 * Safe to call more often: each lead is asked once (review_requested_at), nothing else happens.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return new NextResponse('Niet toegestaan', { status: 401 });
  const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, '');
  const before = new Date(Date.now() - REVIEW_AFTER_DAYS * 86_400_000).toISOString();
  const client = db();
  const { data } = await client
    .from('responses')
    .select('id, chosen_at, painters(company_name), jobs(title, customer_deleted_at, profiles(email, full_name))')
    .eq('status', 'chosen')
    .is('review_requested_at', null)
    .lte('chosen_at', before)
    .limit(200);
  let sent = 0;
  for (const r of (data ?? []) as any[]) {
    // Claim it first, so two runs never mail the same customer twice.
    const { data: claimed } = await client.from('responses').update({ review_requested_at: new Date().toISOString() }).eq('id', r.id).is('review_requested_at', null).select('id');
    if (!claimed?.length || r.jobs?.customer_deleted_at) continue;
    const { count } = await client.from('reviews').select('id', { count: 'exact', head: true }).eq('response_id', r.id);
    if (count) continue;
    const first = (r.jobs?.profiles?.full_name ?? '').split(' ')[0];
    await sendMail(r.jobs?.profiles?.email, `Hoe was ${r.painters?.company_name}?`, 'Laat even weten hoe het ging',
      `<p>Hallo ${first},</p><p>Een paar dagen geleden kwam je via SchildersConnect in contact met <strong>${r.painters?.company_name}</strong> voor "${r.jobs?.title}". Hoe ging het? Met een beoordeling van een minuut help je andere klanten kiezen, en de schilder ook.</p>`,
      { label: 'Geef een beoordeling', url: `${site}/account/beoordelen/${r.id}` }).catch(() => null);
    sent++;
  }
  const jobsRemoved = await removeOldJobs().catch(() => 0);
  const logRemoved = await removeOldLog().catch(() => 0);
  return NextResponse.json({ ok: true, sent, logRemoved, jobsRemoved });
}
