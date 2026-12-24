import 'server-only';
import { headers } from 'next/headers';
import { db } from './supabase/admin';
import { ADMIN_EMAIL, sendMail } from './mail';
import { siteUrl } from './site';
import { deviceName } from './securityLogKinds';

/** More views of contact details than this within one hour, by one account, raises an alarm. */
const VIEW_ALARM_PER_HOUR = 40;
/** More failed logins than this within one hour, for one address, raises an alarm. */
const FAILED_LOGIN_ALARM_PER_HOUR = 8;
/** For an admin account the bar is lower: a few wrong passwords or codes already raise the alarm. */
const ADMIN_FAILED_ALARM_PER_HOUR = 3;

/** Every admin gets security mail (Brian and Peter), plus the fixed admin address. */
async function adminAddresses() {
  const { data } = await db().from('profiles').select('email').eq('role', 'admin');
  const all = [ADMIN_EMAIL, ...(data ?? []).map((r: any) => r.email)].filter(Boolean).map((e) => String(e).toLowerCase());
  return [...new Set(all)];
}

async function isAdminEmail(email: string) {
  const { data } = await db().from('profiles').select('role').eq('email', email.toLowerCase()).maybeSingle();
  return data?.role === 'admin';
}

type Who = { id?: string | null; email?: string | null };

async function requestInfo() {
  try {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || '';
    const ua = (h.get('user-agent') ?? '').slice(0, 300);
    const city = h.get('x-vercel-ip-city');
    const country = h.get('x-vercel-ip-country');
    const where = [city ? decodeURIComponent(city) : '', country ?? ''].filter(Boolean).join(', ');
    return { ip, ua, where };
  } catch {
    return { ip: '', ua: '', where: '' };
  }
}

function nlTime(d = new Date()) {
  return d.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', dateStyle: 'medium', timeStyle: 'short' });
}

async function insert(who: Who, action: string, detail: string) {
  const info = await requestInfo();
  await db()
    .from('security_log')
    .insert({ user_id: who.id ?? null, email: (who.email ?? '').toLowerCase(), action, detail: detail.slice(0, 500), ip: info.ip, ua: info.ua })
    .then(() => null, () => null);
  return info;
}

async function recentCount(filter: { user_id?: string; email?: string }, actions: string[], minutes = 60) {
  let q = db().from('security_log').select('id', { count: 'exact', head: true }).in('action', actions).gte('at', new Date(Date.now() - minutes * 60_000).toISOString());
  if (filter.user_id) q = q.eq('user_id', filter.user_id);
  if (filter.email) q = q.eq('email', filter.email);
  const { count } = await q;
  return count ?? 0;
}

async function raiseAlarm(who: Who, reason: string) {
  const filter = who.id ? { user_id: who.id } : { email: (who.email ?? '').toLowerCase() };
  if ((await recentCount(filter, ['alarm'])) > 0) return; // at most one alarm per hour per account
  const info = await insert(who, 'alarm', reason);
  const url = `${await siteUrl()}/admin?tab=beveiliging`;
  for (const to of await adminAddresses()) await sendMail(
    to,
    'Beveiligingsalarm SchildersConnect',
    'Er gebeurt iets ongewoons',
    `<p><strong>${reason}</strong></p>
     <p>Account: ${who.email || 'onbekend'}<br>Tijd: ${nlTime()}<br>Apparaat: ${(deviceName(info.ua) || 'onbekend')}${info.where ? `<br>Locatie (ongeveer): ${info.where}` : ''}<br>IP-adres: ${info.ip || 'onbekend'}</p>
     <p>Ben jij dit niet of klopt het niet? Blokkeer het account in Supabase (Authentication, Users), wijzig je wachtwoorden en volg het datalekprotocol in het go-liveplan.</p>`,
    { label: 'Bekijk het logboek', url },
  ).catch(() => null);
}

/** Every successful login. For admins also an e-mail, so a login that was not you stands out at once. */
export async function logLogin(who: Who & { role?: string }, how: 'wachtwoord' | 'zonder_wachtwoord') {
  // Seen this device before for this admin? Then it is a routine login; otherwise the mail says "new device".
  let known = true;
  if (who.role === 'admin' && who.id) {
    const now = await requestInfo();
    const { data: prev } = await db().from('security_log').select('ip, ua').eq('user_id', who.id).eq('action', 'admin_inlog')
      .gte('at', new Date(Date.now() - 90 * 864e5).toISOString()).limit(200);
    known = (prev ?? []).some((r: any) => r.ua === now.ua && (r.ip ?? '').split('.').slice(0, 2).join('.') === now.ip.split('.').slice(0, 2).join('.'));
  }
  const info = await insert(who, who.role === 'admin' ? 'admin_inlog' : 'inlog', [how === 'zonder_wachtwoord' ? 'zonder wachtwoord (testfase)' : '', known ? '' : 'nieuw apparaat'].filter(Boolean).join(', '));
  if (who.role !== 'admin') return;
  for (const addr of await adminAddresses()) {
    await sendMail(
      addr,
      known ? 'Nieuwe inlog op het beheer van SchildersConnect' : 'Let op: inlog op het beheer vanaf een nieuw apparaat',
      known ? 'Er is ingelogd op het beheer' : 'Inlog vanaf een nieuw apparaat',
      `<p>Account: ${who.email}<br>Tijd: ${nlTime()}<br>Apparaat: ${(deviceName(info.ua) || 'onbekend')}${info.where ? `<br>Locatie (ongeveer): ${info.where}` : ''}<br>IP-adres: ${info.ip || 'onbekend'}${how === 'zonder_wachtwoord' ? '<br>Manier: zonder wachtwoord (testfase)' : ''}</p>
       <p>Was jij dit? Dan hoef je niets te doen. Zo niet: wijzig direct je wachtwoord en blokkeer het account in Supabase.</p>`,
    ).catch(() => null);
  }
}

/** Failed login. Many in a short time for one address means someone is guessing passwords. */
export async function logFailedLogin(email: string) {
  const e = email.toLowerCase();
  await insert({ email: e }, 'inlog_mislukt', '');
  const admin = await isAdminEmail(e);
  const limit = admin ? ADMIN_FAILED_ALARM_PER_HOUR : FAILED_LOGIN_ALARM_PER_HOUR;
  const n = await recentCount({ email: e }, ['inlog_mislukt']);
  if (n >= limit) {
    await raiseAlarm({ email: e }, admin
      ? `${n} mislukte inlogpogingen binnen een uur op het beheeraccount ${e}. Iemand probeert mogelijk het wachtwoord te raden.`
      : `Meer dan ${FAILED_LOGIN_ALARM_PER_HOUR} mislukte inlogpogingen binnen een uur voor ${e}.`);
  }
}

/** Wrong code at the admin's second step. The password was right, so a few of these are a strong warning. */
export async function logTwoStepFailure(who: Who) {
  await insert(who, 'tweestaps_mislukt', 'Verkeerde code bij beheer');
  const n = await recentCount(who.id ? { user_id: who.id } : { email: (who.email ?? '').toLowerCase() }, ['tweestaps_mislukt']);
  if (n >= ADMIN_FAILED_ALARM_PER_HOUR) {
    await raiseAlarm(who, `${n} keer een verkeerde code bij de tweestapsverificatie binnen een uur. Het wachtwoord van ${who.email} klopte wel: wijzig het direct als jij dit niet was.`);
  }
}

/** Someone saw personal contact details. Many in a short time means someone may be copying the database. */
export async function logDataView(who: Who, detail: string) {
  if (!who.id) return;
  await insert(who, 'gegevens_bekeken', detail);
  if ((await recentCount({ user_id: who.id }, ['gegevens_bekeken'])) >= VIEW_ALARM_PER_HOUR) {
    await raiseAlarm(who, `Ongewoon veel contactgegevens bekeken: meer dan ${VIEW_ALARM_PER_HOUR} keer binnen een uur.`);
  }
}

/** Days and count after which repeated contact-sharing attempts raise an alarm to the admin. */
const CONTACT_ALARM = { days: 7, attempts: 3 };

/**
 * Someone tried to put contact details in text the other side sees before a match. The text was refused;
 * this records what was tried (for the admin's review) and alarms the admin on repeated attempts.
 */
export async function logContactAttempt(who: Who & { role?: string }, where: string, kinds: string[], text: string) {
  const excerpt = text.replace(/\s+/g, ' ').slice(0, 300);
  await insert(who, 'contact_geblokkeerd', `${where} (${who.role ?? 'onbekend'}): ${kinds.join(', ')} | "${excerpt}"`);
  const n = await recentCount(who.id ? { user_id: who.id } : { email: (who.email ?? '').toLowerCase() }, ['contact_geblokkeerd'], CONTACT_ALARM.days * 24 * 60);
  if (n >= CONTACT_ALARM.attempts) await raiseAlarm(who, `${n} keer geprobeerd contactgegevens te delen in ${CONTACT_ALARM.days} dagen (laatste: ${where}). Bekijk het account en blokkeer het als het opzet is.`);
}

/** Someone downloaded the security log: that is personal data leaving the site, so it is logged too. */
export async function logDownload(who: Who, rows: number) {
  await insert(who, 'logboek_gedownload', `${rows} regels`);
}

/** New password set: logged, and always mailed, so an owner who did not do this can act at once. */
export async function passwordChanged(who: Who) {
  const info = await insert(who, 'wachtwoord_gewijzigd', 'via Wachtwoord vergeten');
  await sendMail(who.email, 'Je wachtwoord is gewijzigd', 'Je wachtwoord is gewijzigd',
    `<p>Het wachtwoord van je account bij SchildersConnect is zojuist gewijzigd. Op andere apparaten ben je uitgelogd.</p>
     <p>Tijd: ${nlTime()}<br>Apparaat: ${deviceName(info.ua) || 'onbekend'}${info.where ? `<br>Locatie (ongeveer): ${info.where}` : ''}</p>
     <p>Was jij dit? Dan hoef je niets te doen.</p>
     <p><strong>Was jij dit niet?</strong> Dan heeft iemand anders waarschijnlijk toegang tot je mailbox. Wijzig eerst het wachtwoord van je e-mail, kies daarna via de knop een nieuw wachtwoord bij ons en laat het ons weten.</p>`,
    { label: 'Nieuw wachtwoord kiezen', url: `${await siteUrl()}/wachtwoord-vergeten` },
  ).catch(() => null);
}
