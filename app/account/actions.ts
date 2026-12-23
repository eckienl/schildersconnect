'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { sendMail } from '@/lib/mail';
import { siteUrl } from '@/lib/site';
import { deletePhotos } from '@/lib/photos';
import { findContact, contactRefusal } from '@/lib/contactGuard';
import { logContactAttempt } from '@/lib/security';
import { LEAD_PRICE_CENTS, PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';

export async function chooseResponse(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const responseId = clean(formData.get('response_id'), 64);
  const jobId = clean(formData.get('job_id'), 64);
  const { data, error } = await db().rpc('select_response', { p_response: responseId, p_customer: profile.id, p_price: LEAD_PRICE_CENTS });
  const code = error ? 'fout' : String(data);
  if (code === 'ok') {
    const { data: r } = await db().from('responses').select('painters(company_name, profiles(email)), jobs(title, city)').eq('id', responseId).maybeSingle();
    const x: any = r;
    const { count: earlier } = await db().from('responses').select('id', { count: 'exact', head: true }).eq('job_id', jobId).eq('status', 'chosen');
    const second = (earlier ?? 0) > 0
      ? '<p>Goed om te weten: de klant had eerder contact met een andere schilder en kiest nu voor jou.</p>' : '';
    await sendMail(x?.painters?.profiles?.email, `Je bent gekozen voor "${x?.jobs?.title}"`, 'De klant kiest jou!',
      `<p>De klant van "${x?.jobs?.title}" in ${x?.jobs?.city} wil met <strong>${x?.painters?.company_name}</strong> in contact komen.</p>
       <p>Bevestig binnen ${PAY_WINDOW_HOURS} uur door de lead te betalen: ${leadPriceText()}, via iDEAL. Direct daarna zie je naam, telefoonnummer, e-mail en adres van de klant. Betaal je niet op tijd, dan vervalt de keuze en kan de klant iemand anders kiezen.</p>${second}`,
      { label: 'Bevestigen en betalen', url: `${await siteUrl()}/schilder/betaal/${responseId}` });
  }
  const back = clean(formData.get('back'), 40) === 'reacties' ? '/account/reacties' : `/account/klus/${jobId}`;
  redirect(`${back}?m=${code === 'ok' ? 'gekozen' : code}`);
}

export async function closeJob(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const jobId = clean(formData.get('job_id'), 64);
  await db().from('jobs').update({ status: 'closed' }).eq('id', jobId).eq('customer_id', profile.id);
  redirect(`/account/klus/${jobId}?m=gesloten`);
}

/** The customer turns down a reaction before choosing. The painter hears it kindly and pays nothing; the place opens up for others. */
export async function declineResponse(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const responseId = clean(formData.get('response_id'), 64);
  const jobId = clean(formData.get('job_id'), 64);
  const { data, error } = await db().rpc('decline_response', { p_response: responseId, p_customer: profile.id });
  const code = error ? 'fout' : String(data);
  if (code === 'ok') {
    const { data: r } = await db().from('responses').select('painters(company_name, profiles(email)), jobs(title, city)').eq('id', responseId).maybeSingle();
    const x: any = r;
    await sendMail(x?.painters?.profiles?.email, `Over je reactie op "${x?.jobs?.title}"`, 'De klant gaat verder met een ander',
      `<p>De klant van "${x?.jobs?.title}" heeft laten weten niet verder te gaan met jouw reactie. Je hebt hiervoor niets betaald.</p><p>Bedankt voor je reactie. Er staan vast weer nieuwe opdrachten voor je klaar.</p>`,
      { label: 'Bekijk opdrachten', url: `${await siteUrl()}/schilder/opdrachten` }).catch(() => null);
  }
  const back = clean(formData.get('back'), 40) === 'reacties' ? '/account/reacties' : `/account/klus/${jobId}`;
  redirect(`${back}?m=${code === 'ok' ? 'afgewezen' : code}`);
}

/** The customer removes a job from their overview. It closes for painters; paid leads and invoices stay intact. */
export async function deleteJob(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const jobId = clean(formData.get('job_id'), 64);
  const client = db();
  const { data: job } = await client.from('jobs').select('id, customer_id, photos, responses(status)').eq('id', jobId).maybeSingle();
  if (!job || job.customer_id !== profile.id) redirect('/account?m=fout');
  const statuses = ((job as any).responses ?? []).map((r: any) => r.status);
  if (statuses.includes('awaiting_payment')) redirect(`/account/klus/${jobId}?m=verwijderen_wacht`);
  await client.from('jobs').update({ status: 'closed', customer_deleted_at: new Date().toISOString() }).eq('id', jobId).eq('customer_id', profile.id);
  // Nobody has paid for this job: its photos are no longer needed.
  if (!statuses.includes('chosen') && (job as any).photos?.length) await deletePhotos((job as any).photos).catch(() => null);
  redirect('/account?m=verwijderd');
}

/** A star rating and a few words after the lead. One per paid lead, only by the customer who chose this painter. */
export async function submitReview(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const responseId = clean(formData.get('response_id'), 64);
  const rating = Math.round(Number(formData.get('rating')));
  const body = clean(formData.get('body'), 1000);
  const back = `/account/beoordelen/${responseId}`;
  if (!(rating >= 1 && rating <= 5)) redirect(`${back}?m=${encodeURIComponent('Kies 1 tot 5 sterren.')}`);
  const hits = findContact(body);
  if (hits.length) {
    await logContactAttempt({ id: profile.id, email: profile.email, role: profile.role }, 'beoordeling', hits.map((h) => h.kind), body);
    redirect(`${back}?m=${encodeURIComponent(contactRefusal(hits, 'klant').replace(/Zodra je.*$/, 'Laat contactgegevens weg uit je beoordeling.'))}`);
  }
  const client = db();
  const { data: r } = await client.from('responses').select('id, status, job_id, painter_id, jobs(customer_id, title), painters(company_name, profiles(email))').eq('id', responseId).maybeSingle();
  const x: any = r;
  if (!x || x.status !== 'chosen' || x.jobs?.customer_id !== profile.id) redirect('/account?m=fout');
  const { error } = await client.from('reviews').insert({ response_id: responseId, job_id: x.job_id, painter_id: x.painter_id, customer_id: profile.id, rating, body });
  if (error && error.code !== '23505') redirect(`${back}?m=fout`);
  if (!error) {
    await sendMail(x.painters?.profiles?.email, 'Je hebt een nieuwe beoordeling', `${rating} van de 5 sterren`,
      `<p>De klant van "${x.jobs?.title}" heeft <strong>${x.painters?.company_name}</strong> beoordeeld met ${rating} van de 5 sterren.</p>${body ? `<p>&ldquo;${body.replace(/</g, '&lt;')}&rdquo;</p>` : ''}`,
      { label: 'Bekijk je beoordelingen', url: `${await siteUrl()}/schilder` }).catch(() => null);
  }
  redirect(`${back}?m=beoordeeld`);
}
