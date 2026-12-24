'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { findContact, contactRefusal } from '@/lib/contactGuard';
import { namesPainter } from '@/lib/identity';
import { placeName as placeNameServer } from '@/lib/sanitize';
import { logContactAttempt } from '@/lib/security';
import { MAX_CHOSEN_PER_JOB, MAX_RESPONSES_PER_JOB, SPECIALTIES } from '@/lib/config';
import { startLeadPayment } from '@/lib/leads';
import { ADMIN_EMAIL, sendMail } from '@/lib/mail';
import { siteUrl } from '@/lib/site';

async function requirePainterProfile() {
  const s = await getSession();
  if (!s.profile) redirect('/inloggen?next=/schilder');
  if (s.profile.role !== 'schilder' && s.profile.role !== 'admin') redirect('/account');
  return s;
}

export async function savePainter(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const { profile, painter } = await requirePainterProfile();
  const company_name = clean(formData.get('company_name'), 120);
  {
    const desc = clean(formData.get('description'), 2000);
    const hits = [...findContact(company_name), ...findContact(desc)];
    if (hits.length) {
      await logContactAttempt({ id: profile.id, email: profile.email, role: profile.role }, 'bedrijfsprofiel', hits.map((h) => h.kind), `${company_name} / ${desc}`);
      return { error: contactRefusal(hits, 'schilder') + ' Je website kun je wel apart invullen; die ziet een klant pas na de keuze.' };
    }
  }
  const kvk = clean(formData.get('kvk'), 12).replace(/\s/g, '');
  const postcode = clean(formData.get('postcode'), 10).toUpperCase();
  const city = clean(formData.get('city'), 60);
  const radius_km = Math.min(150, Math.max(5, Number(formData.get('radius_km')) || 25));
  const specialties = formData.getAll('specialties').map(String).filter((s) => SPECIALTIES.includes(s as any));
  let website = clean(formData.get('website'), 200);
  if (website && !/^https?:\/\//.test(website)) website = 'https://' + website;

  if (!company_name || !city) return { error: 'Vul je bedrijfsnaam en plaats in.' };
  if (!/^\d{8}$/.test(kvk)) return { error: 'Vul een geldig KvK-nummer van 8 cijfers in.' };
  if (!/^\d{4}\s?[A-Z]{2}$/.test(postcode)) return { error: 'Vul een geldige postcode in.' };
  if (formData.get('truth') !== 'on') return { error: 'Bevestig dat je gegevens kloppen.' };

  // One painter account per company: the same KvK number may not be used twice.
  const { data: sameKvk } = await db().from('painters').select('id').eq('kvk', kvk).neq('id', profile.id).limit(1);
  if (sameKvk && sameKvk.length) return { error: 'Er is al een schildersaccount met dit KvK-nummer. Log in met dat account, of neem contact met ons op als dit niet klopt.' };

  const row = {
    id: profile.id,
    company_name,
    kvk,
    postcode,
    city,
    radius_km,
    insured: formData.get('insured') === 'on',
    website,
    description: clean(formData.get('description'), 2000),
    specialties,
    // Re-submitting after "needs_info" puts the painter back in the queue.
    status: painter?.status === 'approved' ? 'approved' : 'pending',
  };
  const { error } = await db().from('painters').upsert(row);
  if (error) return { error: 'Opslaan lukte niet. Probeer het opnieuw.' };
  if (painter?.status !== 'approved') {
    await sendMail(ADMIN_EMAIL, `Nieuwe aanmelding: ${company_name}`, 'Nieuwe schilder wacht op controle',
      `<p><strong>${company_name}</strong> (${city}, KvK ${kvk}) heeft zich aangemeld.</p>`, { label: 'Naar beheer', url: `${await siteUrl()}/admin` });
  }
  redirect(painter?.status === 'approved' ? '/schilder?m=opgeslagen' : '/schilder?m=aangemeld');
}

export async function respond(formData: FormData) {
  const { profile, painter } = await requirePainterProfile();
  const jobId = clean(formData.get('job_id'), 64);
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  if (painter.paused_until && new Date(painter.paused_until).getTime() > Date.now()) redirect(`/schilder/klus/${jobId}?m=gepauzeerd`);
  const client = db();

  const { data: job } = await client.from('jobs').select('id, status').eq('id', jobId).maybeSingle();
  if (!job || job.status !== 'open') redirect(`/schilder/klus/${jobId}?m=klus_gesloten`);

  const { count: taken } = await client.from('responses').select('id', { count: 'exact', head: true }).eq('job_id', jobId).in('status', ['awaiting_payment', 'chosen']);
  if ((taken ?? 0) >= MAX_CHOSEN_PER_JOB) redirect(`/schilder/klus/${jobId}?m=vol`);

  const { count } = await client.from('responses').select('id', { count: 'exact', head: true }).eq('job_id', jobId).not('status', 'in', '(declined,refunded)');
  if ((count ?? 0) >= MAX_RESPONSES_PER_JOB) redirect(`/schilder/klus/${jobId}?m=vol`);

  const message = clean(formData.get('message'), 1500);
  const price_indication = clean(formData.get('price_indication'), 60);
  if (namesPainter(`${message} ${price_indication}`, { company_name: painter.company_name, full_name: profile.full_name, website: painter.website })) {
    redirect(`/schilder/klus/${jobId}?m=${encodeURIComponent('Laat je bedrijfsnaam, je eigen naam en je website weg uit je bericht. De klant ziet die zodra hij jou kiest en jij bevestigt; tot die tijd ben je anoniem, net als je concurrenten.')}`);
  }
  const hits = [...findContact(message), ...findContact(price_indication)];
  if (hits.length) {
    await logContactAttempt({ id: profile.id, email: profile.email, role: profile.role }, `reactie op klus ${jobId}`, hits.map((h) => h.kind), `${message} / ${price_indication}`);
    redirect(`/schilder/klus/${jobId}?m=${encodeURIComponent(contactRefusal(hits, 'schilder'))}`);
  }
  if (message.length < 20) redirect(`/schilder/klus/${jobId}?m=${encodeURIComponent('Schrijf een bericht van minimaal 20 tekens.')}`);

  const { error } = await client.from('responses').insert({ job_id: jobId, painter_id: painter.id, message, price_indication });
  if (error) redirect(`/schilder/klus/${jobId}?m=${error.code === '23505' ? 'al_gereageerd' : 'fout'}`);
  const { data: owner } = await client.from('jobs').select('title, profiles(email, full_name)').eq('id', jobId).maybeSingle();
  const o: any = owner;
  await sendMail(o?.profiles?.email, `Nieuwe reactie op "${o?.title}"`, 'Er is een schilder die je wil helpen',
    `<p>Hallo ${o?.profiles?.full_name?.split(' ')[0] ?? ''},</p><p>Een gescreende schilder uit ${placeNameServer(painter.city)} heeft gereageerd op je opdracht "${o?.title}", met een bericht${price_indication ? ' en een prijsindicatie' : ''}. Bekijk de reactie en kies of je met deze schilder in contact wilt komen.</p>`,
    { label: 'Bekijk de reactie', url: `${await siteUrl()}/account/klus/${jobId}` });
  redirect(`/schilder/klus/${jobId}?m=gereageerd`);
}

/** The customer chose this painter: pay the lead via iDEAL to get the contact details. */
export async function payLead(formData: FormData) {
  const { painter } = await requirePainterProfile();
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  const responseId = clean(formData.get('response_id'), 64);
  const { data: r } = await db().from('responses').select('id, status, job_id, jobs(title)').eq('id', responseId).eq('painter_id', painter.id).maybeSingle();
  if (!r) redirect('/schilder/reacties?m=fout');
  if (r.status === 'chosen') redirect(`/schilder/klus/${r.job_id}?m=al_betaald`);
  if (r.status !== 'awaiting_payment') redirect(`/schilder/klus/${r.job_id}?m=lead_verlopen`);
  const url = await startLeadPayment({ responseId: r.id, painterId: painter.id, company: painter.company_name, jobId: r.job_id, jobTitle: (r as any).jobs?.title ?? 'opdracht' });
  redirect(url);
}

export async function saveWeeklyLimit(formData: FormData) {
  const { painter } = await requirePainterProfile();
  if (!painter) redirect('/schilder');
  const raw = clean(formData.get('weekly_limit'), 6);
  const value = raw === '' ? null : Math.max(0, Math.round(Number(raw)) || 0);
  await db().from('painters').update({ weekly_limit: value }).eq('id', painter.id);
  redirect('/schilder/betalingen?m=opgeslagen');
}

export async function reportMatch(formData: FormData) {
  const { painter } = await requirePainterProfile();
  if (!painter) redirect('/schilder');
  const responseId = clean(formData.get('response_id'), 64);
  const jobId = clean(formData.get('job_id'), 64);
  const reason = clean(formData.get('reason'), 60);
  const note = clean(formData.get('note'), 1000);
  const client = db();
  const { data: r } = await client.from('responses').select('id, status, report_status').eq('id', responseId).eq('painter_id', painter.id).maybeSingle();
  if (!r || r.status !== 'chosen' || r.report_status) redirect(`/schilder/klus/${jobId}?m=fout`);
  await client.from('responses').update({ report_reason: reason, report_note: note, report_status: 'open' }).eq('id', responseId);
  await sendMail(ADMIN_EMAIL, `Melding over een lead door ${painter.company_name}`, 'Een schilder meldt een probleem met een lead',
    `<p><strong>${painter.company_name}</strong>: ${reason}</p><p>${note}</p>`, { label: 'Naar matches', url: `${await siteUrl()}/admin?tab=matches` });
  redirect(`/schilder/klus/${jobId}?m=gemeld`);
}
