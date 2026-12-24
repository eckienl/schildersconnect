'use server';

import { passwordProblem } from '@/lib/password';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createAuthClient } from '@/lib/supabase/server';
import { db } from '@/lib/supabase/admin';
import { homeFor } from '@/lib/session';
import { clean } from '@/lib/sanitize';
import { isConfigured } from '@/lib/env';
import { CLOSED_TEXT, accountsClosed } from '@/lib/launch';
import { QUICK_LOGIN_EMAIL, quickLoginOn } from '@/lib/quickLogin';
import { logFailedLogin, logLogin, passwordChanged } from '@/lib/security';

function safeNext(next: string) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '';
}

async function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  const proto = h.get('x-forwarded-proto') ?? 'https';
  return `${proto}://${host}`;
}

export type AuthState = { error?: string; info?: string };

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isConfigured) return { error: 'De database is nog niet gekoppeld.' };
  const email = clean(formData.get('email'), 200).toLowerCase();
  const password = String(formData.get('password') ?? '');
  const next = safeNext(clean(formData.get('next'), 300));

  const supabase = await createAuthClient();

  // TIJDELIJK (testfase): het beheerdersadres komt binnen zonder wachtwoord. Zie lib/quickLogin.ts.
  if (!password && email === QUICK_LOGIN_EMAIL && quickLoginOn()) {
    const { data: link, error: linkError } = await db().auth.admin.generateLink({ type: 'magiclink', email });
    const token_hash = link?.properties?.hashed_token;
    if (linkError || !token_hash) return { error: 'Snel inloggen lukte niet. Probeer het opnieuw.' };
    const { data: verified, error: otpError } = await supabase.auth.verifyOtp({ type: 'magiclink', token_hash });
    if (otpError || !verified.user) return { error: 'Snel inloggen lukte niet. Probeer het opnieuw.' };
    const { data: qp } = await db().from('profiles').select('role').eq('id', verified.user.id).maybeSingle();
    await logLogin({ id: verified.user.id, email, role: qp?.role }, 'zonder_wachtwoord');
    redirect(next || '/admin');
  }
  if (!password) return { error: 'Vul je wachtwoord in.' };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.message?.toLowerCase().includes('confirm')) {
      return { error: 'Bevestig eerst je e-mailadres via de link in je mailbox.' };
    }
    await logFailedLogin(email);
    return { error: 'E-mailadres of wachtwoord klopt niet.' };
  }
  const { data: profile } = await db().from('profiles').select('role').eq('id', data.user.id).maybeSingle();
  await logLogin({ id: data.user.id, email, role: profile?.role }, 'wachtwoord');
  redirect(next || homeFor((profile?.role as any) ?? 'particulier'));
}

const EXISTS = 'Er bestaat al een account met dit e-mailadres. Log in met dat account. Eén e-mailadres hoort bij één account: wil je zowel klussen plaatsen als als schilder werken, gebruik dan voor je schildersbedrijf een ander e-mailadres.';

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isConfigured) return { error: 'De database is nog niet gekoppeld.' };
  if (await accountsClosed()) return { error: CLOSED_TEXT };
  const role = formData.get('role') === 'schilder' ? 'schilder' : 'particulier';
  const full_name = clean(formData.get('full_name'), 120);
  const phone = clean(formData.get('phone'), 30);
  const email = clean(formData.get('email'), 200).toLowerCase();
  const password = String(formData.get('password') ?? '');
  const terms = formData.get('terms') === 'on';
  const next = safeNext(clean(formData.get('next'), 300)) || (role === 'schilder' ? '/schilder/aanmelden' : '/account');

  if (!full_name || !email || !phone) return { error: 'Vul je naam, e-mailadres en telefoonnummer in.' };
  { const pwErr = passwordProblem(password); if (pwErr) return { error: pwErr }; }
  if (!terms) return { error: 'Ga akkoord met de voorwaarden om verder te gaan.' };

  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { role, full_name, phone },
      emailRedirectTo: `${await siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    if (error.message.toLowerCase().includes('registered')) return { error: EXISTS };
    return { error: 'Registreren lukte niet: ' + error.message };
  }
  // Supabase answers an existing address with a user without identities instead of an error.
  if (!data.user || (data.user.identities && data.user.identities.length === 0)) return { error: EXISTS };
  if (data.session) redirect(next);
  return { info: `We hebben een bevestigingslink gestuurd naar ${email}. Klik op de link om verder te gaan.` };
}

export async function signOut() {
  if (isConfigured) {
    const supabase = await createAuthClient();
    await supabase.auth.signOut();
  }
  redirect('/');
}

/** Sends a reset link. Always gives the same answer, so nobody can find out which addresses have an account. */
export async function requestReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isConfigured) return { error: 'De database is nog niet gekoppeld.' };
  const email = clean(formData.get('email'), 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Vul een geldig e-mailadres in.' };
  const supabase = await createAuthClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/wachtwoord-nieuw`,
  });
  if (error && /rate|seconds|limit/i.test(error.message)) {
    return { error: 'Er is net al een mail verstuurd. Wacht een paar minuten en probeer het dan opnieuw.' };
  }
  return { info: 'Als er een account bij dit adres hoort, krijg je binnen een paar minuten een mail met een link. Kijk ook in je map met ongewenste e-mail.' };
}

/** Sets a new password for the user who arrived through the reset link. */
export async function setNewPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get('password') ?? '');
  const repeat = String(formData.get('repeat') ?? '');
  { const pwErr = passwordProblem(password); if (pwErr) return { error: pwErr }; }
  if (password !== repeat) return { error: 'De twee wachtwoorden zijn niet hetzelfde.' };
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: 'De link is verlopen. Vraag een nieuwe aan via “Wachtwoord vergeten”.' };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: /different|same/i.test(error.message) ? 'Kies een ander wachtwoord dan je oude.' : 'Opslaan lukte niet. Probeer het opnieuw.' };
  // Whoever was still logged in elsewhere (perhaps not the owner) is out now, and the owner hears about the change.
  await supabase.auth.signOut({ scope: 'others' }).then(() => null, () => null);
  await passwordChanged({ id: data.user.id, email: data.user.email });
  const { data: profile } = await db().from('profiles').select('role').eq('id', data.user.id).maybeSingle();
  redirect(homeFor((profile?.role as any) ?? 'particulier'));
}
