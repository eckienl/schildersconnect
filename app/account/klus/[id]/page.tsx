import Link from 'next/link';
import { requireAdminSecondStep } from '@/lib/mfa';
import { placeName } from '@/lib/sanitize';
import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { logDataView } from '@/lib/security';
import { budgetLabel } from '@/lib/budget';
import { maskContact } from '@/lib/contactGuard';
import { anonName, hideIdentity } from '@/lib/identity';
import { ratingsFor } from '@/lib/reviews';
import { Stars } from '@/app/components/Stars';
import { customerMenu } from '@/lib/menus';
import { DashShell } from '@/app/components/DashShell';
import { Icon } from '@/app/components/Icon';
import { MAX_CHOSEN_PER_JOB, PAY_WINDOW_HOURS } from '@/lib/config';
import { expireUnpaidLeads } from '@/lib/leads';
import { Flash } from '@/app/components/Flash';
import { JobDetails } from '@/app/components/JobDetails';
import { chooseResponse, closeJob, declineResponse, deleteJob } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const { id } = await params;
  const { m } = await searchParams;
  const { profile } = await requireProfile(`/account/klus/${id}`, 'particulier');
  const client = db();
  await expireUnpaidLeads();
  const { data: job } = await client.from('jobs').select('*').eq('id', id).maybeSingle();
  if (!job || (job.customer_id !== profile.id && profile.role !== 'admin') || (job.customer_deleted_at && profile.role !== 'admin')) notFound();
  if (job.customer_id !== profile.id) await requireAdminSecondStep(`/account/klus/${id}`);

  const { data: responses } = await client
    .from('responses')
    .select('*, painters(id, company_name, city, description, specialties, insured, website, profiles(full_name, phone, email))')
    .eq('job_id', id)
    .order('created_at', { ascending: true });

  if ((responses ?? []).some((r: any) => r.status === 'chosen')) await logDataView(profile, `contactgegevens schilder bij klus ${id}`);
  // The customer has now seen these reactions: the new-reaction banner and badge go away.
  if (job.customer_id === profile.id && (responses ?? []).some((r: any) => !r.customer_seen_at)) {
    await client.from('responses').update({ customer_seen_at: new Date().toISOString() }).eq('job_id', id).is('customer_seen_at', null);
  }
  const order = [...(responses ?? [])].sort((a: any, b: any) => +new Date(a.created_at) - +new Date(b.created_at)).map((r: any) => r.id);
  const ratings = await ratingsFor((responses ?? []).map((r: any) => r.painters?.id));
  const paid = (responses ?? []).filter((r: any) => r.status === 'chosen');
  const waiting = (responses ?? []).some((r: any) => r.status === 'awaiting_payment');
  const canChoose = job.status === 'open' && !waiting && paid.length < MAX_CHOSEN_PER_JOB;
  // After a first painter has paid, the customer may pick one other painter if it doesn't work out.
  const secondChoice = canChoose && paid.length === 1;

  return (
    <DashShell title="Mijn account" icon="user" menu={await customerMenu(profile)} active="/account">
        <Link href="/account" className="back"><Icon name="back" size={16} /> Mijn opdrachten</Link>
        <div className="dash-head">
          <div>
            <h1>{job.title}</h1>
            <div className="meta"><span>{placeName(job.city)}</span><span>{budgetLabel(job)}</span></div>
          </div>
          {job.status === 'open' ? (
            <div className="row">
              <Link href={`/account/klus/${job.id}/bewerken`} className="btn btn-sm"><Icon name="edit" size={16} /> Bewerken</Link>
              <form action={closeJob}>
                <input type="hidden" name="job_id" value={job.id} />
                <button className="btn btn-ghost btn-sm">Opdracht sluiten</button>
              </form>
              <DeleteJobButton jobId={job.id} />
            </div>
          ) : (
            <div className="row"><span className="badge">Gesloten</span><DeleteJobButton jobId={job.id} /></div>
          )}
        </div>

        <div className="stack">
          <Flash code={m} />

          <h2 style={{ fontSize: '1.2rem', marginTop: 24 }}>
            Reacties van schilders <span className="muted">({responses?.length ?? 0})</span>
          </h2>
          <p className="small muted">
            Vergelijk de reacties en kies de schilder die je het meeste vertrouwen geeft. Alleen hij krijgt je contactgegevens, zodra hij
            binnen {PAY_WINDOW_HOURS} uur bevestigt. Klikt het daarna niet, dan kun je nog één andere schilder kiezen. Kiezen is gratis en
            verplicht je tot niets.
          </p>

          {secondChoice && (
            <div className="alert alert-info">
              <strong>Klikt het niet met {paid[0]?.painters?.company_name}?</strong> Je kunt nog één andere schilder kiezen. Die krijgt dan ook
              je contactgegevens. Kom je er wel uit, dan hoef je niets te doen.
            </div>
          )}

          {!responses || responses.length === 0 ? (
            <div className="empty">
              Nog geen reacties. Gescreende schilders in de buurt van {placeName(job.city)} zien je opdracht nu. We mailen je zodra er een reactie binnenkomt.
            </div>
          ) : (
            responses.map((r: any) => {
              const p = r.painters;
              const chosen = r.status === 'chosen';
              // Until the painter has paid, he is "Schilder A uit Zeist": nothing to google.
              const who = { company_name: p?.company_name, full_name: p?.profiles?.full_name, website: p?.website };
              const name = chosen ? p?.company_name : anonName(order.indexOf(r.id), p?.city);
              const rating = ratings.get(p?.id);
              const shown = (t: string) => (chosen ? t : hideIdentity(maskContact(t), who));
              return (
                <div key={r.id} className="card" style={chosen ? { borderColor: 'var(--mint-text)' } : undefined}>
                  <div className="row between">
                    <div>
                      <h3 style={{ margin: 0 }}>{name}</h3>
                      <div className="meta">
                        {rating && <Stars value={rating.avg} count={rating.count} />}
                        <span className="badge badge-green">Gescreend</span>
                        {p?.insured && <span className="badge">Verzekerd</span>}
                      </div>
                    </div>
                    {r.price_indication && (
                      <div style={{ textAlign: 'right' }}>
                        <div className="small muted">Prijsindicatie</div>
                        <strong>{r.price_indication}</strong>
                      </div>
                    )}
                  </div>
                  <p style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>{shown(r.message ?? '')}</p>
                  {p?.description && <p className="small muted" style={{ whiteSpace: 'pre-wrap' }}>{shown(p.description)}</p>}
                  {p?.specialties?.length > 0 && (
                    <div className="row" style={{ gap: 6, marginBottom: 12 }}>
                      {p.specialties.map((s: string) => <span key={s} className="badge">{s}</span>)}
                    </div>
                  )}
                  {chosen ? (
                    <div className="alert alert-success">
                      <strong>Gekozen.</strong> Neem contact op met {p?.profiles?.full_name}:
                      <br />Telefoon: <a href={`tel:${p?.profiles?.phone}`}>{p?.profiles?.phone}</a>
                      <br />E-mail: <a href={`mailto:${p?.profiles?.email}`}>{p?.profiles?.email}</a>
                      {p?.website && <><br />Website: <a href={p.website} target="_blank" rel="noreferrer">{p.website.replace(/^https?:\/\//, '')}</a></>}
                      <br /><Link href={`/account/beoordelen/${r.id}`}>Beoordeel deze schilder</Link>
                    </div>
                  ) : r.status === 'awaiting_payment' ? (
                    <div className="alert alert-info">
                      <strong>Gekozen.</strong> We hebben {name} laten weten dat je met hem in contact wilt. Zodra hij bevestigt
                      (uiterlijk {deadline(r.selected_at)}), zien jullie hier elkaars contactgegevens en krijg je een mail.
                    </div>
                  ) : r.status === 'declined' ? (
                    <span className="badge">Afgewezen</span>
                  ) : r.status === 'refunded' ? (
                    <span className="badge">Niet meer beschikbaar</span>
                  ) : r.status === 'expired' && !canChoose ? (
                    <span className="badge">Niet bevestigd</span>
                  ) : canChoose ? (
                    <div className="resp-actions">
                      <form action={chooseResponse}>
                        {r.status === 'expired' && <p className="small muted" style={{ marginTop: 0 }}>Deze schilder heeft eerder niet op tijd bevestigd. Je kunt hem opnieuw kiezen.</p>}
                        <input type="hidden" name="response_id" value={r.id} />
                        <input type="hidden" name="job_id" value={job.id} />
                        <button className={secondChoice ? 'btn btn-ghost' : 'btn'}>{secondChoice ? 'Kies deze schilder als tweede' : 'Kies deze schilder'}</button>
                      </form>
                      <DeclineButton responseId={r.id} jobId={job.id} />
                    </div>
                  ) : null}
                  {r.status === 'sent' && !canChoose && job.status === 'open' && <DeclineButton responseId={r.id} jobId={job.id} />}
                </div>
              );
            })
          )}

          <div className="row between" style={{ marginTop: 32 }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Je aanvraag</h2>
            {job.status === 'open' && <Link href={`/account/klus/${job.id}/bewerken`} className="link-arrow"><Icon name="edit" size={16} /> Aanvraag bewerken</Link>}
          </div>
          <div className="card">
            <JobDetails job={job} showFullPostcode />
          </div>
        </div>
    </DashShell>
  );
}

function deadline(selectedAt: string | null) {
  const d = new Date(new Date(selectedAt ?? Date.now()).getTime() + PAY_WINDOW_HOURS * 3600 * 1000);
  return d.toLocaleString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
}

function DeclineButton({ responseId, jobId }: { responseId: string; jobId: string }) {
  return (
    <details className="confirm">
      <summary>Niet geïnteresseerd</summary>
      <form action={declineResponse} className="confirm-box">
        <p className="small">De schilder krijgt een nette mail dat je niet verder gaat. Hij betaalt niets, en er komt een plek vrij voor een andere schilder.</p>
        <input type="hidden" name="response_id" value={responseId} />
        <input type="hidden" name="job_id" value={jobId} />
        <button className="btn btn-ghost btn-sm">Ja, wijs deze reactie af</button>
      </form>
    </details>
  );
}

function DeleteJobButton({ jobId }: { jobId: string }) {
  return (
    <details className="confirm">
      <summary>Verwijderen</summary>
      <form action={deleteJob} className="confirm-box">
        <p className="small">De opdracht verdwijnt uit je overzicht en schilders kunnen er niet meer op reageren. Heb je al contact met een schilder, dan blijft dat gewoon bestaan.</p>
        <input type="hidden" name="job_id" value={jobId} />
        <button className="btn btn-ghost btn-sm">Ja, verwijder deze opdracht</button>
      </form>
    </details>
  );
}
