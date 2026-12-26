'use server';

import { requireAdminSecondStep } from '@/lib/mfa';
import { findContact, contactRefusal } from '@/lib/contactGuard';
import { logContactAttempt } from '@/lib/security';
import { passwordProblem } from '@/lib/password';
import { headers } from 'next/headers';
import { deletePhotos } from '@/lib/photos';
import { CLOSED_TEXT, accountsClosed } from '@/lib/launch';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase/admin';
import { createAuthClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { resolveBudget, sizeForJob } from '@/lib/budget';
import { JOB_TYPES } from '@/lib/config';

type Result = { error?: string };

function parseJob(fd: FormData): { error?: string; row?: Record<string, any>; contact?: { kinds: string[]; text: string } } {
  const location = clean(fd.get('location_type'), 10);
  const job_type = clean(fd.get('job_type'), 60);
  const m2 = Math.round(Number(fd.get('surface_m2')));
  const title = clean(fd.get('title'), 90);
  const postcode = clean(fd.get('postcode'), 10).toUpperCase().replace(/\s/g, '');
  const city = clean(fd.get('city'), 60);
  if (!JOB_TYPES.includes(job_type as any)) return { error: 'Kies wat er geschilderd moet worden.' };
  if (!['binnen', 'buiten', 'beide'].includes(location)) return { error: 'Kies of het binnen- of buitenwerk is.' };
  if (!m2 || m2 < 1 || m2 > 20000) return { error: 'Vul een geldig aantal m² in.' };
  if (!title) return { error: 'Geef je opdracht een korte titel.' };
  {
    const text = `${title} / ${clean(fd.get('description'), 3000)} / ${clean(fd.get('substrate'), 60)}`;
    const hits = findContact(text);
    if (hits.length) return { error: contactRefusal(hits, 'klant'), contact: { kinds: hits.map((h) => h.kind), text } };
  }
  if (!/^\d{4}[A-Z]{2}$/.test(postcode)) return { error: 'Vul een geldige postcode in, bijvoorbeeld 3991 AB.' };
  if (!city) return { error: 'Vul je woonplaats in.' };
  const b = resolveBudget(clean(fd.get('budget'), 20), Math.round(Number(fd.get('own_amount')) || 0));
  const condition = clean(fd.get('condition'), 80);
  const scaffold = location === 'binnen' ? 'nee' : clean(fd.get('scaffold_needed'), 20) || 'weet niet';
  // The match price follows the job itself; the customer's budget only counts when it is higher.
  const sized = sizeForJob({ job_type, surface_m2: m2, condition, scaffold_needed: scaffold, estimate_low: b.low, estimate_high: b.high });
  return {
    row: {
      title,
      location_type: location,
      job_type,
      surface_m2: m2,
      substrate: clean(fd.get('substrate'), 60),
      condition,
      scaffold_needed: scaffold,
      description: clean(fd.get('description'), 3000),
      postcode: postcode.replace(/^(\d{4})([A-Z]{2})$/, '$1 $2'),
      city,
      timing: clean(fd.get('timing'), 60),
      estimate_low: b.low,
      estimate_high: b.high,
      size_class: sized.size,
      match_cost: sized.matchCost,
    },
  };
}

async function uploadPhotos(fd: FormData, ownerId: string, max: number) {
  const client = db();
  const urls: string[] = [];
  const files = fd.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0).slice(0, Math.max(0, max));
  for (const file of files) {
    if (!file.type.startsWith('image/')) continue;
    const path = `${ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await client.storage.from('job-photos').upload(path, file, { contentType: file.type });
    if (!error) urls.push(path); // private bucket: only the path is stored, links are signed when shown
  }
  return urls;
}

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  return `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('x-forwarded-host') ?? h.get('host')}`;
}

export async function createJob(fd: FormData): Promise<Result> {
  const parsed = parseJob(fd);
  const { profile } = await getSession();
  if (parsed.contact) await logContactAttempt({ id: profile?.id, email: profile?.email ?? clean(fd.get('email'), 200), role: profile?.role ?? 'nieuwe klant' }, 'nieuwe klus', parsed.contact.kinds, parsed.contact.text);
  if (parsed.error) return { error: parsed.error };

  let customerId = profile?.id;
  let loggedIn = Boolean(profile);
  if (profile?.role === 'schilder') return { error: 'Met een schildersaccount kun je geen opdracht plaatsen.' };

  if (!profile) {
    // Werkspot-style: the account is created at the end of the request.
    if (await accountsClosed()) return { error: CLOSED_TEXT };
    const full_name = clean(fd.get('full_name'), 120);
    const email = clean(fd.get('email'), 200).toLowerCase();
    const phone = clean(fd.get('phone'), 30);
    const password = String(fd.get('password') ?? '');
    if (!full_name || !email || !phone) return { error: 'Vul je naam, e-mailadres en telefoonnummer in.' };
    { const pwErr = passwordProblem(password); if (pwErr) return { error: pwErr }; }
    if (fd.get('terms') !== 'on') return { error: 'Ga akkoord met de voorwaarden om je opdracht te plaatsen.' };
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role: 'particulier', full_name, phone }, emailRedirectTo: `${await siteUrl()}/auth/callback?next=/account` },
    });
    if (error) {
      if (error.message.toLowerCase().includes('registered')) return { error: 'Er bestaat al een account met dit e-mailadres. Log eerst in; je ingevulde opdracht blijft bewaard.' };
      return { error: 'Account aanmaken lukte niet: ' + error.message };
    }
    if (!data.user || (data.user.identities && data.user.identities.length === 0)) {
      return { error: 'Er bestaat al een account met dit e-mailadres. Log eerst in; je ingevulde opdracht blijft bewaard.' };
    }
    customerId = data.user.id;
    loggedIn = Boolean(data.session);
  }

  const photos = await uploadPhotos(fd, customerId!, 6);
  const { data, error } = await db().from('jobs').insert({ ...parsed.row, customer_id: customerId, photos }).select('id').single();
  if (error || !data) return { error: 'Opslaan lukte niet. Probeer het opnieuw.' };
  if (loggedIn) redirect(`/account/klus/${data.id}?m=klus_geplaatst`);
  redirect(`/klus-geplaatst?nieuw=1&email=${encodeURIComponent(clean(fd.get('email'), 200))}`);
}

export async function updateJob(jobId: string, fd: FormData): Promise<Result> {
  const { profile } = await getSession();
  if (!profile) return { error: 'Je sessie is verlopen. Log opnieuw in.' };
  const client = db();
  const { data: job } = await client.from('jobs').select('*').eq('id', jobId).maybeSingle();
  if (job && job.customer_id !== profile.id) await requireAdminSecondStep();
  if (!job || (job.customer_id !== profile.id && profile.role !== 'admin')) return { error: 'Deze opdracht kun je niet bewerken.' };
  if (job.status !== 'open') return { error: 'Een gesloten opdracht kun je niet meer bewerken.' };

  const parsed = parseJob(fd);
  if (parsed.contact) await logContactAttempt({ id: profile.id, email: profile.email, role: profile.role }, `klus ${jobId} bewerken`, parsed.contact.kinds, parsed.contact.text);
  if (parsed.error) return { error: parsed.error };
  const row = parsed.row!;

  // Once a painter has paid for a match, the budget (and so the match price) is fixed.
  const { count } = await client.from('responses').select('id', { count: 'exact', head: true }).eq('job_id', jobId).eq('status', 'chosen');
  if ((count ?? 0) > 0) {
    row.estimate_low = job.estimate_low;
    row.estimate_high = job.estimate_high;
    row.size_class = job.size_class;
    row.match_cost = job.match_cost;
  }

  const remove = new Set(fd.getAll('remove_photo').map(String));
  const kept = (job.photos ?? []).filter((p: string) => !remove.has(p));
  const removed = (job.photos ?? []).filter((p: string) => remove.has(p));
  const added = await uploadPhotos(fd, job.customer_id, 6 - kept.length);
  const { error } = await client.from('jobs').update({ ...row, photos: [...kept, ...added] }).eq('id', jobId);
  if (error) return { error: 'Opslaan lukte niet. Probeer het opnieuw.' };
  await deletePhotos(removed);
  redirect(`/account/klus/${jobId}?m=bijgewerkt`);
}
