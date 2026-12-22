'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { sendMail } from '@/lib/mail';
import { siteUrl } from '@/lib/site';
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
      { label: 'Bevestigen en betalen', url: `${await siteUrl()}/schilder/klus/${jobId}` });
  }
  redirect(`/account/klus/${jobId}?m=${code === 'ok' ? 'gekozen' : code}`);
}

export async function closeJob(formData: FormData) {
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen');
  const jobId = clean(formData.get('job_id'), 64);
  await db().from('jobs').update({ status: 'closed' }).eq('id', jobId).eq('customer_id', profile.id);
  redirect(`/account/klus/${jobId}?m=gesloten`);
}
