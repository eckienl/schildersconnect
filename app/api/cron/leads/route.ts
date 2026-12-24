import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase/admin';
import { sendMail } from '@/lib/mail';
import { PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';

export const dynamic = 'force-dynamic';

const HOUR = 3_600_000;

/**
 * Runs every hour (vercel.json).
 * 1. Lapses choices the painter didn't confirm in time.
 * 2. Reminds painters who were chosen: once halfway, once with 4 hours left.
 * 3. Pauses painters who let 3 choices lapse (14 days), and tells them why.
 * Safe to run more often: every mail is claimed first, so nobody gets it twice.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return new NextResponse('Niet toegestaan', { status: 401 });
  const site = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, '');
  const client = db();
  await client.rpc('expire_unpaid_leads');

  const now = Date.now();
  const { data: waiting } = await client
    .from('responses')
    .select('id, selected_at, reminded_at, final_reminded_at, painters(company_name, profiles(email)), jobs(title, city)')
    .eq('status', 'awaiting_payment')
    .limit(500);
  let reminders = 0;
  for (const r of (waiting ?? []) as any[]) {
    const left = new Date(r.selected_at).getTime() + PAY_WINDOW_HOURS * HOUR - now;
    const half = left <= (PAY_WINDOW_HOURS / 2) * HOUR;
    const final = left <= 4 * HOUR && left > 0;
    const field = final && !r.final_reminded_at ? 'final_reminded_at' : half && !r.reminded_at && !final ? 'reminded_at' : null;
    if (!field) continue;
    const { data: claimed } = await client.from('responses').update({ [field]: new Date().toISOString() }).eq('id', r.id).is(field, null).select('id');
    if (!claimed?.length) continue;
    const hours = Math.max(1, Math.round(left / HOUR));
    const to = r.painters?.profiles?.email;
    await sendMail(to,
      final ? `Nog ${hours} uur: de klant wacht op je bevestiging` : 'Herinnering: de klant heeft jou gekozen',
      final ? 'Je keuze verloopt bijna' : 'De klant wacht op je',
      `<p>Een klant heeft jou gekozen voor "${r.jobs?.title}" in ${r.jobs?.city}. Bevestig binnen <strong>${hours} uur</strong> (${leadPriceText()}) en je krijgt direct de contactgegevens.</p>
       <p>Bevestig je niet op tijd, dan vervalt de keuze en kan de klant een andere schilder kiezen. Laat je drie keer een keuze verlopen, dan kun je 14 dagen niet reageren op nieuwe klussen.</p>`,
      { label: 'Bevestigen en betalen', url: `${site}/schilder/betaal/${r.id}` }).catch(() => null);
    reminders++;
  }

  const { data: paused } = await client.rpc('pause_unreliable_painters');
  for (const p of (paused ?? []) as any[]) {
    const { data: who } = await client.from('profiles').select('email, full_name').eq('id', p.painter_id).maybeSingle();
    await client.from('security_log').insert({ user_id: p.painter_id, email: who?.email ?? null, action: 'schilder_gepauzeerd', detail: `${p.lapsed} keuzes laten verlopen; 14 dagen pauze` });
    await sendMail(who?.email, 'Je account staat 14 dagen op pauze', 'Je account staat op pauze',
      `<p>Hallo ${(who?.full_name ?? '').split(' ')[0]},</p><p>Je bent ${p.lapsed} keer door een klant gekozen zonder op tijd te bevestigen. Die klanten hebben daardoor op je gewacht. Daarom kun je de komende 14 dagen niet reageren op nieuwe klussen. Daarna gaat je account vanzelf weer open.</p><p>Niet mee eens? Dan kun je bezwaar maken via de contactpagina; we reageren binnen 14 dagen.</p>`,
      { label: 'Naar je account', url: `${site}/schilder` }).catch(() => null);
  }
  return NextResponse.json({ ok: true, reminders, paused: (paused ?? []).length });
}
