import { availableJobs } from '@/lib/available';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { painterMenu } from '@/lib/menus';
import { Flash } from '@/app/components/Flash';
import { DashShell } from '@/app/components/DashShell';
import { Icon } from '@/app/components/Icon';
import { JobRow } from './JobRow';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const sp = await searchParams;
  const { painter } = await requireProfile('/schilder', 'schilder');
  if (!painter) redirect('/schilder/aanmelden');
  const menu = await painterMenu(painter);

  if (painter.status !== 'approved') {
    const steps: [string, boolean][] = [
      ['Account aangemaakt', true],
      ['Bedrijfsgegevens ingevuld', true],
      ['Controle door SchildersConnect', false],
      ['Toegang tot opdrachten: gratis reageren', false],
    ];
    return (
      <DashShell title="Schildersaccount" icon="roller" menu={menu} active="/schilder">
        <div className="stack">
          <Flash code={sp.m} />
          <div className="card">
            {painter.status === 'rejected' ? (
              <>
                <h1 style={{ fontSize: '1.6rem' }}>Je aanmelding is niet goedgekeurd</h1>
                <p className="muted">{painter.admin_note || 'Neem contact met ons op als je denkt dat dit niet klopt.'}</p>
              </>
            ) : painter.status === 'needs_info' ? (
              <>
                <h1 style={{ fontSize: '1.6rem' }}>Aanvulling nodig: we hebben nog iets van je nodig</h1>
                <p>{painter.admin_note}</p>
                <Link href="/schilder/aanmelden" className="btn">Gegevens aanvullen</Link>
              </>
            ) : (
              <>
                <h1 style={{ fontSize: '1.6rem' }}>Je aanmelding is in behandeling</h1>
                <p className="muted">
                  We controleren de gegevens van {painter.company_name}, meestal binnen 2 werkdagen. Je krijgt bericht zodra je
                  opdrachten kunt bekijken.
                </p>
                <ol style={{ paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
                  {steps.map(([label, done], i) => (
                    <li key={label} className="row" style={{ gap: 10 }}>
                      <span className="step-num" style={{ margin: 0, width: 30, height: 30, fontSize: '0.9rem', background: done ? 'var(--green-text)' : 'var(--line)', color: done ? 'var(--white)' : 'var(--muted)' }}>
                        {done ? <Icon name="check" size={16} strokeWidth={3} /> : i + 1}
                      </span>
                      <span style={{ fontWeight: done ? 700 : 500 }}>{label}</span>
                    </li>
                  ))}
                </ol>
                <Link href="/schilder/aanmelden" className="btn btn-ghost btn-sm" style={{ marginTop: 10 }}>Gegevens bekijken of wijzigen</Link>
              </>
            )}
          </div>
        </div>
      </DashShell>
    );
  }

  const client = db();
  const [{ data: mine }, { jobs: fresh, total: freshTotal }] = await Promise.all([
    client.from('responses').select('job_id, status').eq('painter_id', painter.id),
    availableJobs(painter.id, {}, 1, 5),
  ]);
  const matches = (mine ?? []).filter((r: any) => r.status === 'chosen').length;
  const waiting = (mine ?? []).filter((r: any) => r.status === 'awaiting_payment').length;

  return (
    <DashShell title="Schildersaccount" icon="roller" menu={menu} active="/schilder">
      <div className="dash-head">
        <div>
          <div className="muted small">Dashboard</div>
          <h1>{painter.company_name}</h1>
        </div>
        <Link href="/schilder/opdrachten" className="btn btn-sm"><Icon name="list" size={16} /> Opdrachten bekijken</Link>
      </div>
      <div className="stack">
        <Flash code={sp.m} />
        {waiting > 0 && (
          <div className="alert alert-warn">
            <strong>{waiting === 1 ? 'Een klant heeft' : `${waiting} klanten hebben`} jou gekozen.</strong> Bevestig binnen 48 uur om de contactgegevens te krijgen.{' '}
            <Link href="/schilder/betalingen">Bevestig en betaal</Link>
          </div>
        )}
        <div className="grid grid-3">
          <div className="stat"><div className="num">{waiting}</div><div className="lbl">Wachten op jouw bevestiging</div></div>
          <div className="stat"><div className="num">{mine?.length ?? 0}</div><div className="lbl">Reacties verstuurd</div></div>
          <div className="stat"><div className="num">{matches}</div><div className="lbl">Leads: klanten met wie je contact hebt</div></div>
        </div>
        <div className="row between" style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Nieuwste opdrachten</h2>
          <Link href="/schilder/opdrachten" className="link-arrow">Alle {freshTotal.toLocaleString('nl-NL')} opdrachten</Link>
        </div>
        {fresh.length === 0 ? (
          <div className="empty">Er staan op dit moment geen nieuwe opdrachten voor je klaar. Je betaalt niets zolang er niets gebeurt.</div>
        ) : (
          <div className="list">{fresh.map((j: any) => <JobRow key={j.id} job={j} />)}</div>
        )}
      </div>
    </DashShell>
  );
}
