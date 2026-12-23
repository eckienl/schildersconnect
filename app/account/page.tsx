import Link from 'next/link';
import { placeName } from '@/lib/sanitize';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { budgetLabel } from '@/lib/budget';
import { customerMenu } from '@/lib/menus';
import { DashShell } from '../components/DashShell';
import { Icon } from '../components/Icon';
import { Flash } from '../components/Flash';
import { PeriodFilter } from '../components/PeriodFilter';
import { parsePeriod, yearsSince } from '@/lib/period';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ jaar?: string; maand?: string; m?: string }> }) {
  const sp = await searchParams;
  const { profile } = await requireProfile('/account', 'particulier');
  const period = parsePeriod(sp);
  let q = db()
    .from('jobs')
    .select('id, title, city, status, created_at, estimate_low, estimate_high, job_type, responses(id, status)')
    .eq('customer_id', profile.id)
    .neq('status', 'removed')
    .is('customer_deleted_at', null)
    .order('created_at', { ascending: false });
  if (period.from && period.to) q = q.gte('created_at', period.from).lt('created_at', period.to);
  const [{ data: jobs }, { data: first }] = await Promise.all([
    q,
    db().from('jobs').select('created_at').eq('customer_id', profile.id).is('customer_deleted_at', null).order('created_at', { ascending: true }).limit(1),
  ]);
  const hasAny = (first ?? []).length > 0;

  return (
    <DashShell title="Mijn account" icon="user" menu={await customerMenu(profile)} active="/account">
      <div className="dash-head">
        <div>
          <div className="muted small">Welkom terug</div>
          <h1>Hallo {profile.full_name.split(' ')[0] || 'daar'}</h1>
        </div>
        <Link href="/klus-plaatsen" className="btn"><Icon name="plus" size={18} /> Nieuwe opdracht</Link>
      </div>
      <Flash code={sp.m} />
      <h2 style={{ fontSize: '1.2rem' }}>Mijn opdrachten</h2>
      {hasAny && <PeriodFilter years={yearsSince(first?.[0]?.created_at)} year={period.year} month={period.month} resetHref="/account" />}
      {hasAny && (!jobs || jobs.length === 0) ? (
        <div className="empty"><p>Geen opdrachten in {period.label}.</p></div>
      ) : !jobs || jobs.length === 0 ? (
        <div className="empty">
          <p>Je hebt nog geen opdrachten geplaatst.</p>
          <Link href="/klus-plaatsen" className="btn">Plaats je eerste opdracht</Link>
        </div>
      ) : (
        <div className="list">
          {jobs.map((j: any) => {
            const total = (j.responses ?? []).filter((r: any) => r.status !== 'declined').length;
            const chosen = j.responses?.filter((r: any) => r.status === 'chosen').length ?? 0;
            return (
              <Link key={j.id} href={`/account/klus/${j.id}`} className="item">
                <div>
                  <h3>{j.title}</h3>
                  <div className="meta">
                    <span><Icon name="pin" size={14} />{placeName(j.city)}</span>
                    <span>{j.job_type}</span>
                    <span>{budgetLabel(j)}</span>
                    <span>Geplaatst {new Date(j.created_at).toLocaleDateString('nl-NL')}</span>
                  </div>
                </div>
                <div className="row">
                  {j.status === 'closed' && <span className="badge">Gesloten</span>}
                  {chosen > 0 && <span className="badge badge-green">{chosen} gekozen</span>}
                  <span className={`badge ${total > 0 ? 'badge-orange' : ''}`}>{total} {total === 1 ? 'reactie' : 'reacties'}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </DashShell>
  );
}
