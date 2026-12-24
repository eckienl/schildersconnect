'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { requireAdminSecondStep } from '@/lib/mfa';
import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { eur, inclVat } from '@/lib/config';
import { MOLLIE_ENABLED, refundPayment } from '@/lib/mollie';
import { sendMail } from '@/lib/mail';
import { siteUrl } from '@/lib/site';
import { PREVIEW_COOKIE } from '@/lib/launch';
import { mailPaid } from '@/lib/notify';
import { logQuery, readLogFilter } from '@/lib/securityLogKinds';

async function painterContact(id: string) {
  const { data } = await db().from('painters').select('company_name, profiles(email, full_name)').eq('id', id).maybeSingle();
  const p: any = data;
  return { email: p?.profiles?.email as string | undefined, company: p?.company_name as string | undefined };
}

async function requireAdmin() {
  const { profile } = await getSession();
  if (!profile || profile.role !== 'admin') redirect('/');
  await requireAdminSecondStep();
}

export async function approvePainter(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('id'), 64);
  await db().from('painters').update({ status: 'approved', approved_at: new Date().toISOString(), admin_note: '' }).eq('id', id);
  const c = await painterContact(id);
  await sendMail(c.email, 'Je aanmelding is goedgekeurd', `Welkom bij SchildersConnect, ${c.company ?? ''}!`,
    `<p>Je aanmelding is goedgekeurd. Je kunt nu opdrachten bekijken en er gratis op reageren. Je betaalt alleen als een klant jou kiest.</p>`,
    { label: 'Bekijk opdrachten', url: `${await siteUrl()}/schilder/opdrachten` });
  redirect('/admin?m=goedgekeurd');
}

export async function setPainterStatus(formData: FormData) {
  await requireAdmin();
  const status = clean(formData.get('status'), 20);
  if (!['needs_info', 'rejected', 'pending'].includes(status)) redirect('/admin?m=fout');
  const id = clean(formData.get('id'), 64);
  const note = clean(formData.get('note'), 500);
  await db().from('painters').update({ status, admin_note: note }).eq('id', id);
  const c = await painterContact(id);
  if (status === 'needs_info') {
    await sendMail(c.email, 'We hebben nog iets van je nodig', 'Je aanmelding is bijna klaar',
      `<p>Om je aanmelding af te ronden hebben we nog het volgende nodig:</p><p><strong>${note || 'Neem contact met ons op.'}</strong></p>`,
      { label: 'Gegevens aanvullen', url: `${await siteUrl()}/schilder/aanmelden` });
  } else if (status === 'rejected') {
    await sendMail(c.email, 'Je aanmelding bij SchildersConnect', 'Je aanmelding is niet goedgekeurd', `<p>${note || 'Neem contact met ons op als je denkt dat dit niet klopt.'}</p>`);
  }
  redirect('/admin?m=opgeslagen');
}

export async function removeJob(formData: FormData) {
  await requireAdmin();
  await db().from('jobs').update({ status: 'removed' }).eq('id', clean(formData.get('id'), 64));
  redirect('/admin?tab=klussen&m=opgeslagen');
}

export async function confirmPurchase(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('id'), 64);
  const { data } = await db().rpc('confirm_purchase', { p_purchase: id });
  if (data === 'ok') await mailPaid(id);
  redirect(`/admin?tab=aankopen&m=${data === 'ok' ? 'betaald' : 'fout'}`);
}

export async function cancelPurchase(formData: FormData) {
  await requireAdmin();
  await db().from('purchases').update({ status: 'cancelled' }).eq('id', clean(formData.get('id'), 64)).eq('status', 'open');
  redirect('/admin?tab=aankopen&m=opgeslagen');
}

/** Pays a lead back: Mollie refunds the money, the lead is marked refunded and a credit note gets its own number. */
export async function refundMatch(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('id'), 64);
  const client = db();
  const { data: purchase } = await client.from('purchases').select('id, price_eur, mollie_payment_id, method').eq('response_id', id).eq('kind', 'lead').eq('status', 'paid').maybeSingle();

  // First the money (if paid through Mollie); only when that worked do we change the records.
  if (purchase?.mollie_payment_id && MOLLIE_ENABLED) {
    try {
      await refundPayment(purchase.mollie_payment_id, Math.round(purchase.price_eur * 1.21), 'Terugbetaling lead SchildersConnect');
    } catch (e) {
      console.error('[refund]', e);
      redirect('/admin?tab=matches&m=terugbetaling_mislukt');
    }
  }
  const { data } = await client.rpc('refund_lead', { p_response: id });
  if (data === 'ok') {
    await client.from('responses').update({ report_status: 'teruggeboekt' }).eq('id', id).neq('report_status', '');
    const { data: r } = await client.from('responses').select('painter_id, jobs(title)').eq('id', id).maybeSingle();
    const x: any = r;
    if (x) {
      const c = await painterContact(x.painter_id);
      const amount = purchase ? eur(inclVat(purchase.price_eur)) : '';
      await sendMail(c.email, 'Lead terugbetaald', 'We hebben je betaling teruggestort',
        `<p>Voor de lead "${x.jobs?.title}" storten we ${amount} terug${purchase?.method === 'ideal' ? ' op de rekening waarmee je betaalde (meestal binnen een paar werkdagen)' : ''}. De creditnota staat bij Betalingen.</p>`,
        { label: 'Naar betalingen', url: `${await siteUrl()}/schilder/betalingen` });
    }
  }
  redirect(`/admin?tab=matches&m=${data === 'ok' ? 'teruggeboekt' : 'fout'}`);
}

export async function rejectReport(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('id'), 64);
  const client = db();
  await client.from('responses').update({ report_status: 'afgewezen' }).eq('id', id);
  const { data: r } = await client.from('responses').select('painter_id, jobs(title)').eq('id', id).maybeSingle();
  const x: any = r;
  if (x) {
    const c = await painterContact(x.painter_id);
    await sendMail(c.email, 'Je melding is beoordeeld', 'Je melding is niet toegekend',
      `<p>We hebben je melding over "${x.jobs?.title}" bekeken, maar zien geen reden om het bedrag terug te betalen. ${clean(formData.get('note'), 300)}</p>`);
  }
  redirect('/admin?tab=matches&m=opgeslagen');
}

/** Hide a review that breaks the rules (or show it again). */
export async function toggleReview(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('review_id'), 64);
  const { data } = await db().from('reviews').select('status').eq('id', id).maybeSingle();
  if (data) await db().from('reviews').update({ status: data.status === 'published' ? 'hidden' : 'published' }).eq('id', id);
  redirect('/admin?tab=beoordelingen');
}

/** Lift a painter's pause early (for instance when there was a good reason). */
export async function liftPause(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get('painter_id'), 64);
  await db().from('painters').update({ paused_until: null, paused_at: new Date().toISOString() }).eq('id', id);
  redirect('/admin?m=opgeslagen');
}

/** Tick off an alarm or a login from a new device: it leaves the top of the log, but stays in the log itself. */
export async function handleLogEntry(formData: FormData) {
  await requireAdmin();
  const { profile } = await getSession();
  const id = Number(clean(formData.get('id'), 20));
  if (Number.isSafeInteger(id)) {
    await db().from('security_log').update({ handled_at: new Date().toISOString(), handled_by: profile?.email ?? '' }).eq('id', id).is('handled_at', null);
  }
  const back = new URLSearchParams(clean(formData.get('back'), 300));
  const page = parseInt(back.get('pagina') ?? '1', 10) || 1;
  const filter = readLogFilter({ soort: back.get('soort'), periode: back.get('periode'), account: back.get('account') });
  redirect(`/admin?tab=beveiliging&${logQuery(filter, page > 1 ? { pagina: String(page) } : {})}`);
}

/** Open the whole site for visitors, or show them the "binnenkort" page again. */
export async function setSiteOpen(formData: FormData) {
  await requireAdmin();
  const { profile } = await getSession();
  const open = formData.get('open') === 'ja';
  const { error } = await db().from('site_state').update({ is_open: open, changed_at: new Date().toISOString(), changed_by: profile?.email ?? '' }).eq('id', true);
  if (!error) await db().from('security_log').insert({ user_id: profile?.id ?? null, email: profile?.email ?? '', action: open ? 'site_open' : 'site_dicht', detail: '' });
  redirect(`/admin?m=${error ? 'fout' : open ? 'site_open' : 'site_dicht'}`);
}

/** Lets this browser through while the site is closed, also when logged out: to test it like a visitor. */
export async function setPreview() {
  await requireAdmin();
  const { data } = await db().from('site_state').select('preview_token').maybeSingle();
  if (!data?.preview_token) redirect('/admin?m=fout');
  (await cookies()).set(PREVIEW_COOKIE, data.preview_token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 });
  redirect('/admin?m=voorproef');
}
