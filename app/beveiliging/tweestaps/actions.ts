'use server';

import { redirect } from 'next/navigation';
import { createAuthClient } from '@/lib/supabase/server';
import { getSession } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { db } from '@/lib/supabase/admin';
import { logTwoStepFailure } from '@/lib/security';

export type MfaState = { error?: string; factorId?: string; qr?: string; secret?: string };

const safeNext = (n: string) => (n.startsWith('/') && !n.startsWith('//') ? n : '/admin');

async function log(userId: string, email: string, action: string, detail: string) {
  await db().from('security_log').insert({ user_id: userId, email: email.toLowerCase(), action, detail }).then(() => null, () => null);
}

/** Start setting up an authenticator app: returns the QR code to scan. */
export async function startEnroll(): Promise<MfaState> {
  const { profile } = await getSession();
  if (!profile || profile.role !== 'admin') redirect('/');
  const supabase = await createAuthClient();
  // Remove half-finished attempts, otherwise a new one is refused.
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) if (f.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `SchildersConnect ${new Date().toISOString().slice(0, 10)}` });
  if (error || !data) return { error: 'Instellen lukte niet: ' + (error?.message ?? 'onbekende fout') };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

/** Check the 6-digit code; on success the session is upgraded and the admin area opens. */
export async function verifyCode(prev: MfaState, formData: FormData): Promise<MfaState> {
  const { profile } = await getSession();
  if (!profile || profile.role !== 'admin') redirect('/');
  const code = clean(formData.get('code'), 10).replace(/\s/g, '');
  const next = safeNext(clean(formData.get('next'), 200));
  if (!/^\d{6}$/.test(code)) return { ...prev, error: 'Vul de 6 cijfers uit je app in.' };
  const supabase = await createAuthClient();
  let factorId = clean(formData.get('factor_id'), 80);
  if (!factorId) {
    const { data: factors } = await supabase.auth.mfa.listFactors();
    factorId = (factors?.totp ?? []).find((f) => f.status === 'verified')?.id ?? '';
  }
  if (!factorId) return { error: 'Er is nog geen app ingesteld.' };
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) {
    await logTwoStepFailure({ id: profile.id, email: profile.email });
    return { ...prev, error: 'Die code klopt niet of is verlopen. Probeer de nieuwste code uit je app.' };
  }
  await log(profile.id, profile.email, 'tweestaps_ok', formData.get('factor_id') ? 'App ingesteld en bevestigd' : 'Code bevestigd');
  redirect(next);
}
