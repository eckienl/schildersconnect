import { availableJobs } from '@/lib/available';
import { ratingsFor, REVIEW_AFTER_DAYS } from '@/lib/reviews';
import { Stars } from '@/app/components/Stars';
import { PauseNotice } from './PauseNotice';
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

  const [{ data: reviewRows }, ratingMap] = await Promise.all([
    db().from('reviews').select('id, rating, body, created_at').eq('painter_id', painter.id).eq('status', 'published').order('created_at', { ascending: false }).limit(3),
    ratingsFor([painter.id]),
  ]);
  const reviews = reviewRows ?? [];
  const rating = ratingMap.get(painter.id);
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
        <PauseNotice until={painter.paused_until} />
        <div className="grid grid-3">
          <div className="stat"><div className="num">{waiting}</div><div className="lbl">Wachten op jouw bevestiging</div></div>
          <div className="stat"><div className="num">{mine?.length ?? 0}</div><div className="lbl">Reacties verstuurd</div></div>
          <div className="stat"><div className="num">{matches}</div><div className="lbl">Leads: klanten met wie je contact hebt</div></div>
        </div>
        <div className="card">
            <div className="row between"><h3 style={{ margin: 0 }}>Je beoordelingen</h3>{rating && <Stars value={rating.avg} count={rating.count} />}</div>
            {reviews.length === 0 ? (
              <p className="muted" style={{ marginBottom: 0 }}>
                Nog geen beoordelingen. Na elke klus waarvoor je gekozen bent, vragen we de klant na {REVIEW_AFTER_DAYS} dagen om een beoordeling.
                Je sterren staan daarna bij al je volgende reacties. Tot dan staat er &ldquo;Nieuw op SchildersConnect&rdquo; bij je reacties.
              </p>
            ) : (
            <ul className="review-list">
              {reviews.map((r: any) => (
                <li key={r.id}><Stars value={r.rating} size={14} /> {r.body ? <span>&ldquo;{r.body}&rdquo;</span> : <span className="muted">Geen toelichting</span>} <span className="small muted">{new Date(r.created_at).toLocaleDateString('nl-NL')}</span></li>
              ))}
            </ul>
            )}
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
