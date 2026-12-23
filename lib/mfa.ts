import 'server-only';
import { redirect } from 'next/navigation';
import { createAuthClient } from './supabase/server';

/**
 * Two-step login for admins. The admin area is only open in a session that also passed a code from an
 * authenticator app (Supabase "aal2"). Without a verified app yet, the admin sets one up first.
 */
export async function adminSecondStep(): Promise<'ok' | 'enroll' | 'verify'> {
  const supabase = await createAuthClient();
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === 'aal2') return 'ok';
  const { data: factors } = await supabase.auth.mfa.listFactors();
  return (factors?.totp ?? []).some((f) => f.status === 'verified') ? 'verify' : 'enroll';
}

/** Call at the top of every admin page and admin action. */
export async function requireAdminSecondStep(next = '/admin') {
  if ((await adminSecondStep()) !== 'ok') redirect(`/beveiliging/tweestaps?next=${encodeURIComponent(next)}`);
}
