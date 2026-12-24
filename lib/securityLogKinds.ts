export type LogFilter = { soort: string; periode: string; account: string };
export type LogRow = { id: number; at: string; user_id: string | null; email: string; action: string; detail: string; ip: string; ua: string; handled_at: string | null; handled_by: string };

export const LOG_LABEL: Record<string, [string, string]> = {
  alarm: ['Alarm', 'badge-red'],
  admin_inlog: ['Inlog beheer', 'badge-orange'],
  tweestaps_ok: ['Tweestaps bevestigd', 'badge-green'],
  tweestaps_mislukt: ['Tweestaps mislukt', 'badge-yellow'],
  tweestaps_verwijderd: ['Tweestaps verwijderd', 'badge-yellow'],
  inlog: ['Inlog', ''],
  inlog_mislukt: ['Mislukte inlog', 'badge-yellow'],
  wachtwoord_gewijzigd: ['Wachtwoord gewijzigd', 'badge-orange'],
  gegevens_bekeken: ['Gegevens bekeken', ''],
  contact_geblokkeerd: ['Contactgegevens geweigerd', 'badge-yellow'],
  schilder_gepauzeerd: ['Schilder op pauze', ''],
  logboek_gedownload: ['Logboek gedownload', ''],
  klussen_opgeruimd: ['Oude klussen verwijderd', ''],
  site_open: ['Site live gezet', 'badge-green'],
  site_dicht: ['Site dichtgezet', 'badge-orange'],
};

export const LOG_KINDS = [
  { id: 'alarm', label: 'Alarmen', actions: ['alarm'] },
  { id: 'beheer', label: 'Inlogs op het beheer', actions: ['admin_inlog', 'tweestaps_ok', 'tweestaps_mislukt', 'tweestaps_verwijderd', 'logboek_gedownload', 'site_open', 'site_dicht', 'klussen_opgeruimd'] },
  { id: 'mislukt', label: 'Mislukte inlogs', actions: ['inlog_mislukt', 'tweestaps_mislukt'] },
  { id: 'inlog', label: 'Inlogs van klanten en schilders', actions: ['inlog'] },
  { id: 'wachtwoord', label: 'Wachtwoord gewijzigd', actions: ['wachtwoord_gewijzigd'] },
  { id: 'bekeken', label: 'Gegevens bekeken', actions: ['gegevens_bekeken'] },
  { id: 'contact', label: 'Contactgegevens geweigerd', actions: ['contact_geblokkeerd'] },
  { id: 'pauze', label: 'Schilders op pauze', actions: ['schilder_gepauzeerd'] },
];

export const LOG_PERIODS = [
  { id: '1', label: 'Laatste 24 uur', days: 1 },
  { id: '7', label: 'Laatste 7 dagen', days: 7 },
  { id: '30', label: 'Laatste 30 dagen', days: 30 },
  { id: '90', label: 'Laatste 3 maanden', days: 90 },
  { id: '365', label: 'Laatste jaar', days: 366 },
];

export function readLogFilter(p: { soort?: unknown; periode?: unknown; account?: unknown }): LogFilter {
  const s = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    soort: LOG_KINDS.some((k) => k.id === p.soort) ? s(p.soort) : '',
    periode: LOG_PERIODS.some((k) => k.id === p.periode) ? s(p.periode) : '30',
    account: s(p.account).trim().toLowerCase().replace(/[^a-z0-9@._+-]/g, '').slice(0, 80),
  };
}

export function logQuery(f: LogFilter, extra: Record<string, string> = {}) {
  const q = new URLSearchParams();
  if (f.soort) q.set('soort', f.soort);
  if (f.periode !== '30') q.set('periode', f.periode);
  if (f.account) q.set('account', f.account);
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return q.toString();
}

export function deviceName(ua: string) {
  if (!ua) return '';
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'onbekend apparaat';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\/|CriOS\//.test(ua) ? 'Chrome' : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  return `${browser} op ${os}`;
}
