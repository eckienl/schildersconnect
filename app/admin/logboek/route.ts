import { getSession } from '@/lib/session';
import { adminSecondStep } from '@/lib/mfa';
import { logDownload } from '@/lib/security';
import { logExport } from '@/lib/securityLog';
import { LOG_LABEL, deviceName, readLogFilter } from '@/lib/securityLogKinds';

export const dynamic = 'force-dynamic';

/** Quote every cell; a cell starting with = + - @ gets an apostrophe, so Excel never runs text typed by a user as a formula. */
const cell = (v: string) => {
  const s = (v ?? '').replace(/[\r\n\t]+/g, ' ');
  return `"${(/^\s*[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
const nlTime = (at: string | null) => (at ? new Date(at).toLocaleString('sv-SE', { timeZone: 'Europe/Amsterdam' }) : '');

/** Download of the security log with the filters of the page. Admins with a confirmed second step only; the download itself is logged. */
export async function GET(req: Request) {
  const { profile } = await getSession();
  if (!profile || profile.role !== 'admin' || (await adminSecondStep()) !== 'ok') return new Response('Niet toegestaan', { status: 403 });
  const p = new URL(req.url).searchParams;
  const filter = readLogFilter({ soort: p.get('soort'), periode: p.get('periode'), account: p.get('account') });
  const rows = await logExport(filter);
  await logDownload(profile, rows.length);
  const lines = [['Tijd', 'Wat', 'Account', 'Details', 'IP-adres', 'Apparaat', 'Afgevinkt op', 'Afgevinkt door'].map(cell).join(';')];
  for (const r of rows) lines.push([nlTime(r.at), LOG_LABEL[r.action]?.[0] ?? r.action, r.email, r.detail, r.ip, deviceName(r.ua), nlTime(r.handled_at), r.handled_by].map(cell).join(';'));
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
  return new Response('\ufeff' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="logboek-schildersconnect-${today}.csv"`, 'Cache-Control': 'no-store' },
  });
}
