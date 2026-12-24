import 'server-only';
import { cookies } from 'next/headers';
import { db } from './supabase/admin';

/** Shown next to the tick box and stored with every address, as proof of what someone agreed to. */
export const LAUNCH_CONSENT = 'Ja, mail mij zodra SchildersConnect live is. Daarna wordt mijn adres verwijderd.';
/** Cookie that lets this browser see the whole site while it is still closed for visitors. */
export const PREVIEW_COOKIE = 'sc_voorproef';

export async function launchState() {
  const client = db();
  const [{ data }, { count: customers }, { count: painters }] = await Promise.all([
    client.from('site_state').select('is_open').maybeSingle(),
    client.from('launch_signups').select('id', { count: 'exact', head: true }).eq('kind', 'klant'),
    client.from('launch_signups').select('id', { count: 'exact', head: true }).eq('kind', 'schilder'),
  ]);
  return { open: data?.is_open ?? true, customers: customers ?? 0, painters: painters ?? 0 };
}

export const CLOSED_TEXT = 'SchildersConnect is nog niet open. Laat je e-mailadres achter op de homepage, dan mailen we je zodra je een account kunt maken.';

/** New accounts only once the site is open, or in a browser an admin has marked for testing. Checked on the server, not just hidden. */
export async function accountsClosed() {
  const { data } = await db().from('site_state').select('is_open, preview_token').maybeSingle();
  if (data?.is_open) return false;
  const token = (await cookies()).get(PREVIEW_COOKIE)?.value;
  return !token || !data?.preview_token || token !== data.preview_token;
}
