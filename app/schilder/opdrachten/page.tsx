import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { painterMenu } from '@/lib/menus';
import { JOB_TYPES } from '@/lib/config';
import { availableJobs, JOBS_PER_PAGE } from '@/lib/available';
import { DashShell } from '@/app/components/DashShell';
import { PauseNotice } from '../PauseNotice';
import { JobRow } from '../JobRow';
import { AutoSubmit } from './AutoSubmit';

export const dynamic = 'force-dynamic';

const nl = (n: number) => n.toLocaleString('nl-NL');

export default async function Page({ searchParams }: { searchParams: Promise<{ regio?: string; soort?: string; pagina?: string }> }) {
  const sp = await searchParams;
  const { painter } = await requireProfile('/schilder/opdrachten', 'schilder');
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  const region = painter.postcode.slice(0, 2);
  const soort = sp.soort && (JOB_TYPES as readonly string[]).includes(sp.soort) ? sp.soort : undefined;
  const filter = { region: sp.regio === '1' ? region : null, type: soort ?? null };
  const page = Math.max(1, parseInt(sp.pagina ?? '1', 10) || 1);
  const { jobs, total } = await availableJobs(painter.id, filter, page);
  const pages = Math.max(1, Math.ceil(total / JOBS_PER_PAGE));
  const from = total ? (page - 1) * JOBS_PER_PAGE + 1 : 0;
  const to = Math.min(total, page * JOBS_PER_PAGE);
  const href = (p: number) => {
    const q = new URLSearchParams();
    if (sp.regio === '1') q.set('regio', '1');
    if (soort) q.set('soort', soort);
    if (p > 1) q.set('pagina', String(p));
    const s = q.toString();
    return s ? `/schilder/opdrachten?${s}` : '/schilder/opdrachten';
  };

  return (
    <DashShell title="Schildersaccount" icon="roller" menu={await painterMenu(painter)} active="/schilder/opdrachten">
      <PauseNotice until={painter.paused_until} />
      <div className="dash-head"><h1>Beschikbare opdrachten</h1></div>
      <p className="muted">Reageren is gratis. Je betaalt alleen als de klant jou kiest: één vaste prijs per lead.</p>
      <AutoSubmit>
        <label className="job-filter">
          <span>Regio</span>
          <select name="regio" defaultValue={sp.regio === '1' ? '1' : ''}>
            <option value="">Heel Nederland</option>
            <option value="1">Mijn regio (postcode {region}..)</option>
          </select>
        </label>
        <label className="job-filter">
          <span>Soort werk</span>
          <select name="soort" defaultValue={soort ?? ''}>
            <option value="">Alle soorten</option>
            {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <noscript><button className="btn btn-sm" type="submit">Toon</button></noscript>
        {(sp.regio === '1' || soort) && <Link href="/schilder/opdrachten" className="job-filter-reset">Filters wissen</Link>}
      </AutoSubmit>
      <p className="job-count">
        {total === 0 ? 'Geen opdrachten' : total === 1 ? '1 opdracht' : `${nl(total)} opdrachten`}
        {total > JOBS_PER_PAGE && <span className="muted"> · {nl(from)}–{nl(to)} getoond</span>}
      </p>
      {jobs.length === 0 ? (
        <div className="empty">{sp.regio === '1' || soort ? 'Geen opdrachten met deze filters.' : 'Er staan nu geen nieuwe opdrachten voor je klaar.'}</div>
      ) : (
        <div className="list">{jobs.map((j: any) => <JobRow key={j.id} job={j} />)}</div>
      )}
      {pages > 1 && (
        <nav className="pager" aria-label="Pagina's">
          {page > 1 ? <Link className="btn btn-ghost btn-sm" href={href(page - 1)}>Vorige</Link> : <span />}
          <span className="muted small">Pagina {nl(page)} van {nl(pages)}</span>
          {page < pages ? <Link className="btn btn-ghost btn-sm" href={href(page + 1)}>Volgende</Link> : <span />}
        </nav>
      )}
    </DashShell>
  );
}
