import Link from 'next/link';
import { placeName } from '@/lib/sanitize';
import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { eur, inclVat, leadPriceText } from '@/lib/config';
import { expireUnpaidLeads } from '@/lib/leads';
import { painterMenu } from '@/lib/menus';
import { Flash } from '@/app/components/Flash';
import { DashShell } from '@/app/components/DashShell';
import { saveWeeklyLimit } from '../actions';
import { PeriodFilter } from '@/app/components/PeriodFilter';
import { parsePeriod, yearsSince } from '@/lib/period';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string; jaar?: string; maand?: string }> }) {
  const sp = await searchParams;
  const { m } = sp;
  const period = parsePeriod(sp);
  const { painter } = await requireProfile('/schilder/betalingen', 'schilder');
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  await expireUnpaidLeads();
  const client = db();
  let invoiceQuery = client
    .from('purchases')
    .select('id, kind, bundle, credits, price_eur, invoice_number, paid_at, created_at, status, line_title, responses(jobs(title))')
    .eq('painter_id', painter.id)
    .in('status', ['paid', 'refunded'])
    .order('paid_at', { ascending: false })
    .limit(500);
  if (period.from && period.to) invoiceQuery = invoiceQuery.gte('paid_at', period.from).lt('paid_at', period.to);
  const [{ data: waiting }, { data: invoices }, { data: first }] = await Promise.all([
    client.from('responses').select('id, job_id, selected_at, jobs(title, city)').eq('painter_id', painter.id).eq('status', 'awaiting_payment').order('selected_at', { ascending: true }),
    invoiceQuery,
    client.from('purchases').select('paid_at').eq('painter_id', painter.id).in('status', ['paid', 'refunded']).not('paid_at', 'is', null).order('paid_at', { ascending: true }).limit(1),
  ]);
  const periodTotal = (invoices ?? []).reduce((sum: number, p: any) => sum + (p.kind === 'credit' ? -Math.abs(p.price_eur) : p.price_eur), 0);
  const yearStart = new Date(new Date().getFullYear(), 0, 1).getTime();
  const thisYear = (invoices ?? []).filter((p: any) => new Date(p.paid_at).getTime() >= yearStart).reduce((sum: number, p: any) => sum + p.price_eur, 0);
  const leads = (invoices ?? []).filter((p: any) => p.kind === 'lead').length;

  return (
    <DashShell title="Schildersaccount" icon="roller" menu={await painterMenu(painter)} active="/schilder/betalingen">
      <div className="dash-head">
        <div>
          <h1>Betalingen</h1>
          <p className="muted" style={{ margin: 0 }}>{leadPriceText()} per lead. Je betaalt alleen als een klant jou kiest.</p>
        </div>
      </div>
      <div className="stack">
        <Flash code={m} />

        {(waiting ?? []).length > 0 && (
          <div className="card" style={{ borderColor: 'var(--orange)', borderWidth: 2 }}>
            <h3 style={{ marginTop: 0 }}>Klanten die jou kozen en wachten op je bevestiging</h3>
            <div className="list">
              {(waiting ?? []).map((r: any) => (
                <div key={r.id} className="item">
                  <div><h3>{r.jobs?.title}</h3><div className="meta"><span>{placeName(r.jobs?.city)}</span><span>Gekozen {new Date(r.selected_at).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' })}</span><Link href={`/schilder/klus/${r.job_id}`}>Bekijk de klus</Link></div></div>
                  <a href={`/schilder/betaal/${r.id}`} className="btn">Bevestigen en betalen</a>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-3">
          <div className="stat"><div className="num">{leads}</div><div className="lbl">Leads betaald</div></div>
          <div className="stat"><div className="num">{eur(thisYear / 100)}</div><div className="lbl">Dit jaar, excl. btw</div></div>
          <div className="stat"><div className="num">{painter.weekly_limit ?? '∞'}</div><div className="lbl">Max. leads per week</div></div>
        </div>

        <div className="card">
          <h3>Weeklimiet</h3>
          <p className="small muted">Hoeveel klanten mogen je per 7 dagen kiezen? Is de limiet bereikt, dan kunnen klanten je tijdelijk niet kiezen. Leeg = geen limiet.</p>
          <form action={saveWeeklyLimit} className="row">
            <input name="weekly_limit" type="number" min={0} defaultValue={painter.weekly_limit ?? ''} placeholder="Bijv. 3" style={{ maxWidth: 160 }} />
            <button className="btn btn-ghost">Opslaan</button>
          </form>
        </div>

        <h2 style={{ fontSize: '1.2rem', marginTop: 16 }}>Facturen en creditnota&apos;s</h2>
        {(first ?? []).length > 0 && (
          <>
            <PeriodFilter years={yearsSince(first?.[0]?.paid_at)} year={period.year} month={period.month} resetHref="/schilder/betalingen" />
            {period.year && <p className="job-count">{period.label}: {(invoices ?? []).length} {(invoices ?? []).length === 1 ? 'document' : 'documenten'}, samen {eur(periodTotal / 100)} excl. btw</p>}
          </>
        )}
        {(invoices ?? []).length === 0 ? (
          <div className="empty">{period.year ? `Geen facturen in ${period.label}.` : 'Nog geen facturen. Je eerste factuur verschijnt hier zodra een klant jou kiest en je de lead betaalt.'}</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nummer</th><th>Datum</th><th>Omschrijving</th><th style={{ textAlign: 'right' }}>Incl. btw</th><th></th></tr></thead>
              <tbody>
                {(invoices ?? []).map((p: any) => (
                  <tr key={p.id}>
                    <td>{p.invoice_number ?? '–'}</td>
                    <td>{new Date(p.paid_at ?? p.created_at).toLocaleDateString('nl-NL')}</td>
                    <td>
                      {p.kind === 'lead' ? `Lead: ${p.line_title || p.responses?.jobs?.title || 'opdracht'}` : p.kind === 'credit' ? `Creditnota: ${p.line_title || p.responses?.jobs?.title || ''}` : `Creditbundel ${p.bundle}`}
                      {p.status === 'refunded' && <span className="badge" style={{ marginLeft: 8 }}>Terugbetaald</span>}
                    </td>
                    <td style={{ textAlign: 'right' }}>{eur(inclVat(p.price_eur))}</td>
                    <td><Link href={`/factuur/${p.id}`} className="link-arrow" target="_blank">Bekijk</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashShell>
  );
}
