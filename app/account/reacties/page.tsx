import Link from 'next/link';
import { placeName } from '@/lib/sanitize';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { customerMenu } from '@/lib/menus';
import { MAX_CHOSEN_PER_JOB } from '@/lib/config';
import { maskContact } from '@/lib/contactGuard';
import { anonName, hideIdentity } from '@/lib/identity';
import { ratingsFor } from '@/lib/reviews';
import { Stars } from '../../components/Stars';
import { DashShell } from '../../components/DashShell';
import { Flash } from '../../components/Flash';
import { chooseResponse, declineResponse } from '../actions';

export const dynamic = 'force-dynamic';

/** All reactions on one screen, newest first, with the choice right there: choose or turn down in one click. */
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  const { profile } = await requireProfile('/account/reacties', 'particulier');
  const client = db();
  const { data: jobs } = await client.from('jobs').select('id, title, status').eq('customer_id', profile.id).neq('status', 'removed').is('customer_deleted_at', null);
  const ids = (jobs ?? []).map((j: any) => j.id);
  const jobById = new Map((jobs ?? []).map((j: any) => [j.id, j]));
  const { data: responses } = ids.length
    ? await client.from('responses').select('id, job_id, status, message, price_indication, created_at, customer_seen_at, painter_id, painters(id, company_name, city, insured, website, profiles(full_name))').in('job_id', ids).order('created_at', { ascending: false })
    : { data: [] as any[] };
  const all = responses ?? [];
  // Letter per job in order of reacting, so "Schilder B" is the same here and on the job page.
  const letter = new Map<string, number>();
  for (const id of ids) [...all].filter((r: any) => r.job_id === id).sort((a: any, b: any) => +new Date(a.created_at) - +new Date(b.created_at)).forEach((r: any, i) => letter.set(r.id, i));
  const ratings = await ratingsFor(all.map((r: any) => r.painters?.id));
  const nameOf = (r: any) => (r.status === 'chosen' ? r.painters?.company_name : anonName(letter.get(r.id) ?? 0, r.painters?.city));
  const who = (r: any) => ({ company_name: r.painters?.company_name, full_name: r.painters?.profiles?.full_name, website: r.painters?.website });

  // Per job: can the customer choose now? Not while one painter is confirming, and at most two paid per job.
  const canChoose = new Map<string, boolean>();
  const second = new Map<string, boolean>();
  for (const id of ids) {
    const rs = all.filter((r: any) => r.job_id === id);
    const paid = rs.filter((r: any) => r.status === 'chosen').length;
    const waiting = rs.some((r: any) => r.status === 'awaiting_payment');
    canChoose.set(id, jobById.get(id)?.status === 'open' && !waiting && paid < MAX_CHOSEN_PER_JOB);
    second.set(id, paid === 1);
  }

  // Seen here counts as seen: the "new" counter in the menu goes down.
  const unseen = all.filter((r: any) => r.status === 'sent' && !r.customer_seen_at).map((r: any) => r.id);
  if (unseen.length) await client.from('responses').update({ customer_seen_at: new Date().toISOString() }).in('id', unseen);

  const open = all.filter((r: any) => ['sent', 'expired', 'awaiting_payment'].includes(r.status));
  const done = all.filter((r: any) => !['sent', 'expired', 'awaiting_payment'].includes(r.status));

  return (
    <DashShell title="Mijn account" icon="user" menu={await customerMenu(profile)} active="/account/reacties">
      <div className="dash-head"><div><div className="muted small">Kies wie je spreekt</div><h1>Ontvangen reacties</h1></div></div>
      <div className="stack">
        <Flash code={m} />
        {all.length === 0 ? (
          <div className="empty">Nog geen reacties. Zodra een schilder reageert, zie je het hier en krijg je een mail.</div>
        ) : (
          <>
            {open.length > 0 && (
              <div className="list">
                {open.map((r: any) => {
                  const job: any = jobById.get(r.job_id);
                  const can = canChoose.get(r.job_id) && r.status !== 'awaiting_payment';
                  return (
                    <article key={r.id} className="card resp-card">
                      <div className="resp-top">
                        <span className="resp-avatar" aria-hidden="true">{nameOf(r).replace(/^Schilder /, '').slice(0, 2).trim()}</span>
                        <div className="resp-who">
                          <h3>{nameOf(r)}</h3>
                          <div className="meta">
                            {ratings.get(r.painters?.id) && <Stars value={ratings.get(r.painters?.id)!.avg} count={ratings.get(r.painters?.id)!.count} />}
                            {r.painters?.insured && <span>Verzekerd</span>}
                            <span>Op: <Link href={`/account/klus/${r.job_id}`}>{job?.title}</Link></span>
                          </div>
                        </div>
                        {r.price_indication && <div className="resp-price"><span>Prijsindicatie</span><strong>{r.price_indication}</strong></div>}
                      </div>
                      <p className="resp-msg">{hideIdentity(maskContact(r.message ?? ''), who(r))}</p>
                      {r.status === 'awaiting_payment' ? (
                        <p className="badge badge-yellow">Gekozen, hij bevestigt binnen 48 uur. Daarna krijg je zijn gegevens.</p>
                      ) : can ? (
                        <div className="resp-actions">
                          <form action={chooseResponse}>
                            <input type="hidden" name="response_id" value={r.id} />
                            <input type="hidden" name="job_id" value={r.job_id} />
                            <input type="hidden" name="back" value="reacties" />
                            <button className={second.get(r.job_id) ? 'btn btn-ghost' : 'btn'}>{second.get(r.job_id) ? 'Kies als tweede schilder' : 'Kies deze schilder'}</button>
                          </form>
                          <details className="confirm">
                            <summary>Niet geïnteresseerd</summary>
                            <form action={declineResponse} className="confirm-box">
                              <p className="small">De schilder krijgt een nette mail en betaalt niets. Er komt een plek vrij voor een ander.</p>
                              <input type="hidden" name="response_id" value={r.id} />
                              <input type="hidden" name="job_id" value={r.job_id} />
                            <input type="hidden" name="back" value="reacties" />
                              <button className="btn btn-ghost btn-sm">Ja, wijs af</button>
                            </form>
                          </details>
                        </div>
                      ) : (
                        <p className="small muted">Je hebt voor deze klus al een schilder gekozen. <Link href={`/account/klus/${r.job_id}`}>Bekijk de klus</Link></p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
            {done.length > 0 && (
              <>
                <h2>Afgehandeld</h2>
                <div className="list">
                  {done.map((r: any) => (
                    <Link key={r.id} href={`/account/klus/${r.job_id}`} className="item">
                      <div>
                        <h3>{nameOf(r)}</h3>
                        <div className="meta"><span>{placeName(r.painters?.city)}</span><span>Op: {(jobById.get(r.job_id) as any)?.title}</span></div>
                      </div>
                      {r.status === 'chosen' ? <span className="badge badge-green">Contactgegevens gedeeld</span> : r.status === 'declined' ? <span className="badge">Afgewezen</span> : <span className="badge">Vervallen</span>}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </DashShell>
  );
}
