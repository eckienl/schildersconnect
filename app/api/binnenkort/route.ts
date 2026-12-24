import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase/admin';
import { siteUrl } from '@/lib/site';
import { LAUNCH_CONSENT } from '@/lib/launch';

export const dynamic = 'force-dynamic';

/** More new addresses than this in an hour is not people but a script. */
const MAX_PER_HOUR = 300;

/** Sign up for one mail at the launch. Plain form post, so it works without JavaScript. */
export async function POST(req: Request) {
  const base = await siteUrl();
  const back = (q: string) => NextResponse.redirect(`${base}/?${q}`, 303);
  const form = await req.formData().catch(() => null);
  if (!form) return back('fout=later');
  if (String(form.get('website') ?? '')) return back('aangemeld=1'); // hidden field: only bots fill it in
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email)) return back('fout=mail');
  if (form.get('akkoord') !== 'ja') return back('fout=akkoord');
  const kind = form.get('kind') === 'schilder' ? 'schilder' : 'klant';
  const client = db();
  const { count } = await client.from('launch_signups').select('id', { count: 'exact', head: true }).gte('created_at', new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= MAX_PER_HOUR) return back('fout=later');
  const { error } = await client.from('launch_signups').upsert({ email, kind, consent_text: LAUNCH_CONSENT }, { onConflict: 'email', ignoreDuplicates: true });
  return back(error ? 'fout=later' : 'aangemeld=1');
}
