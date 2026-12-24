import Link from 'next/link';
import { requireAdminSecondStep } from '@/lib/mfa';
import { placeName } from '@/lib/sanitize';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { logDataView } from '@/lib/security';
import { budgetLabel, sizeLabel } from '@/lib/budget';
import { adminMenu } from '@/lib/menus';
import { LEAD_PRICE_CENTS, eur, inclVat } from '@/lib/config';
import { MOLLIE_ENABLED } from '@/lib/mollie';
import { expireUnpaidLeads } from '@/lib/leads';
import { DashShell } from '@/app/components/DashShell';
import { QUICK_LOGIN_EMAIL, quickLoginOn } from '@/lib/quickLogin';
import { Flash } from '@/app/components/Flash';
import { approvePainter, cancelPurchase, confirmPurchase, refundMatch, rejectReport, removeJob, setPainterStatus, toggleReview, liftPause } from './actions';

export const dynamic = 'force-dynamic';

const STATUS: Record<string, [string, string]> = {
  pending: ['In behandeling', 'badge-orange'],
  needs_info: ['Aanvulling nodig', 'badge-yellow'],
  approved: ['Goedgekeurd', 'badge-green'],
  rejected: ['Afgewezen', 'badge-red'],
};

function mask(v: string, kind: 'email' | 'phone') {
  if (kind === 'email') {
    const [user, domain] = v.split('@');
    return `${user.slice(0, 1)}•••@${domain ?? ''}`;
  }
  const digits = v.replace(/\s/g, '');
  return `${digits.slice(0, 3)} •••• ${digits.slice(-2)}`;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; m?: string; toon?: string; soort?: string }> }) {
  const sp = await searchParams;
  const { profile } = await getSession();
  if (!profile) redirect('/inloggen?next=/admin');
  if (profile.role !== 'admin') redirect('/');
  await requireAdminSecondStep(sp.tab ? `/admin?tab=${sp.tab}` : '/admin');
  const tab = ['schilders', 'klussen', 'aankopen', 'matches', 'beveiliging', 'beoordelingen'].includes(sp.tab ?? '') ? sp.tab : 'schilders';
  const shown = typeof sp.toon === 'string' ? sp.toon.slice(0, 64) : '';
  if (shown) await logDataView(profile, `beheer: contactgegevens bekeken (${tab}, ${shown})`);
  const reveal = (id: string, text: string | undefined | null, kind: 'email' | 'phone') =>
    !text ? null : shown === id ? <span>{text}</span> : <span className="masked">{mask(text, kind)}</span>;
  const showLink = (id: string) =>
    shown === id ? null : <Link href={`/admin?tab=${tab}&toon=${id}`} className="small" scroll={false}>Toon contactgegevens</Link>;
  const client = db();
  await expireUnpaidLeads();

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const [{ count: pendingCount }, { count: openJobs }, { data: month }, { count: reports }] = await Promise.all([
    client.from('painters').select('id', { count: 'exact', head: true }).in('status', ['pending']),
    client.from('jobs').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    client.from('purchases').select('price_eur, kind').in('status', ['paid', 'refunded']).gte('paid_at', monthStart),
    client.from('responses').select('id', { count: 'exact', head: true }).eq('report_status', 'open'),
  ]);
  // Revenue this month excl. VAT: paid leads minus credit notes. A refunded lead counts, its credit note subtracts it again.
  const revenue = (month ?? []).reduce((sum: number, p: any) => sum + p.price_eur, 0) / 100;
  const leadsThisMonth = (month ?? []).filter((p: any) => p.kind === 'lead').length;

  let content: React.ReactNode = null;

  if (tab === 'schilders') {
    const { data } = await client.from('painters').select('*, profiles(full_name, email, phone)').order('created_at', { ascending: false });
    const order = ['pending', 'needs_info', 'approved', 'rejected'];
    const painters = (data ?? []).sort((a: any, b: any) => order.indexOf(a.status) - order.indexOf(b.status));
    content = painters.length === 0 ? <div className="empty">Nog geen schilders aangemeld.</div> : (
      <div className="list">
        {painters.map((p: any) => (
          <div key={p.id} className="card">
            <div className="row between">
              <div>
                <h3 style={{ margin: 0 }}>{p.company_name}</h3>
                <div className="meta">
                  <span>{p.profiles?.full_name}</span>{reveal(p.id, p.profiles?.email, 'email')}{reveal(p.id, p.profiles?.phone, 'phone')}{showLink(p.id)}
                </div>
              </div>
              <div className="row">
                {p.paused_until && new Date(p.paused_until).getTime() > Date.now() && (
                  <form action={liftPause}>
                    <input type="hidden" name="painter_id" value={p.id} />
                    <span className="badge badge-red">Pauze tot {new Date(p.paused_until).toLocaleDateString('nl-NL')}</span>
                    <button className="btn btn-ghost btn-sm" type="submit">Pauze opheffen</button>
                  </form>
                )}
                <span className={`badge ${STATUS[p.status]?.[1]}`}>{STATUS[p.status]?.[0]}</span>
              </div>
            </div>
            <dl className="kv" style={{ marginTop: 12 }}>
              <dt>KvK</dt>
              <dd><a href={`https://www.kvk.nl/zoeken/?source=all&q=${p.kvk}`} target="_blank" rel="noreferrer">{p.kvk}</a> (controleer in het KvK-register)</dd>
              <dt>Vestiging</dt><dd>{p.postcode} {placeName(p.city)} · werkgebied {p.radius_km} km</dd>
              <dt>Verzekerd</dt><dd>{p.insured ? 'Ja (opgegeven)' : 'Nee / niet opgegeven'}</dd>
              <dt>Website</dt><dd>{p.website ? <a href={p.website} target="_blank" rel="noreferrer">{p.website}</a> : '–'}</dd>
              <dt>Specialisaties</dt><dd>{p.specialties?.join(', ') || '–'}</dd>
              {p.description && (<><dt>Omschrijving</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{p.description}</dd></>)}
              {p.admin_note && (<><dt>Notitie</dt><dd>{p.admin_note}</dd></>)}
            </dl>
            {p.status !== 'approved' && (
              <div className="row" style={{ marginTop: 14, alignItems: 'flex-start' }}>
                <form action={approvePainter}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="btn btn-green">Goedkeuren</button>
                </form>
                <form action={setPainterStatus} className="row" style={{ flex: 1, minWidth: 280 }}>
                  <input type="hidden" name="id" value={p.id} />
                  <input name="note" type="text" placeholder="Notitie voor de schilder, bijv. 'stuur bewijs van verzekering'" style={{ flex: 1, minWidth: 200 }} />
                  <button className="btn btn-ghost" name="status" value="needs_info">Aanvulling vragen</button>
                  <button className="btn btn-red" name="status" value="rejected">Afwijzen</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (tab === 'klussen') {
    const { data } = await client
      .from('jobs')
      .select('*, profiles(full_name, email), responses(id, status)')
      .neq('status', 'removed')
      .order('created_at', { ascending: false })
      .limit(100);
    content = !data || data.length === 0 ? <div className="empty">Nog geen klussen.</div> : (
      <table className="table">
        <thead><tr><th>Opdracht</th><th>Klant</th><th>Budget en grootte</th><th>Reacties</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {data.map((j: any) => (
            <tr key={j.id}>
              <td><strong>{j.title}</strong><div className="small muted">{j.postcode} {placeName(j.city)} · {j.job_type} · {j.surface_m2} m²</div></td>
              <td>{j.profiles?.full_name}<div className="small muted">{reveal(j.id, j.profiles?.email, 'email')} {showLink(j.id)}</div></td>
              <td>
                <div className="small">{budgetLabel(j)}</div>
                <div className="small muted">Inschatting: {sizeLabel(j.size_class)}</div>
              </td>
              <td>{j.responses?.length ?? 0} ({j.responses?.filter((r: any) => r.status === 'chosen').length ?? 0} leads)</td>
              <td><span className="badge">{j.status}</span></td>
              <td>
                <form action={removeJob}>
                  <input type="hidden" name="id" value={j.id} />
                  <button className="btn btn-red btn-sm">Verwijderen</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  if (tab === 'aankopen') {
    const { data } = await client
      .from('purchases')
      .select('*, painters(company_name, profiles(email)), responses(jobs(title))')
      .order('created_at', { ascending: false })
      .limit(100);
    const KIND: Record<string, string> = { lead: 'Lead', credit: 'Creditnota', bundel: 'Creditbundel (oud)' };
    const STATE: Record<string, [string, string]> = { paid: ['Betaald', 'badge-green'], open: ['Wacht op betaling', 'badge-orange'], cancelled: ['Geannuleerd', ''], refunded: ['Terugbetaald', ''] };
    content = !data || data.length === 0 ? <div className="empty">Nog geen betalingen.</div> : (
      <>
        <p className="small muted">
          {MOLLIE_ENABLED
            ? 'Betalingen via iDEAL worden automatisch verwerkt. Handmatig bevestigen is alleen nodig als iemand per bankoverschrijving betaalde.'
            : 'iDEAL staat nog niet aan. Stuur de schilder een betaalverzoek (bijv. een Tikkie) en bevestig hier zodra er betaald is; de contactgegevens worden dan direct gedeeld.'}
        </p>
        <table className="table">
          <thead><tr><th>Datum</th><th>Schilder</th><th>Omschrijving</th><th style={{ textAlign: 'right' }}>Incl. btw</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {data.map((p: any) => (
              <tr key={p.id}>
                <td>{new Date(p.created_at).toLocaleDateString('nl-NL')}</td>
                <td>{p.painters?.company_name}<div className="small muted">{p.painters?.profiles?.email}</div></td>
                <td>{KIND[p.kind] ?? p.kind}{p.responses?.jobs?.title ? `: ${p.responses.jobs.title}` : ''}</td>
                <td style={{ textAlign: 'right' }}>{eur(inclVat(p.price_eur))}</td>
                <td><span className={`badge ${STATE[p.status]?.[1] ?? ''}`}>{STATE[p.status]?.[0] ?? p.status}</span></td>
                <td>
                  {(p.status === 'paid' || p.status === 'refunded') && p.invoice_number && <a href={`/factuur/${p.id}`} target="_blank" className="link-arrow">{p.kind === 'credit' ? 'Creditnota' : 'Factuur'} {p.invoice_number}</a>}
                  {p.status === 'open' && (
                    <div className="row">
                      <form action={confirmPurchase}><input type="hidden" name="id" value={p.id} /><button className="btn btn-green btn-sm">Betaald</button></form>
                      <form action={cancelPurchase}><input type="hidden" name="id" value={p.id} /><button className="btn btn-ghost btn-sm">Annuleren</button></form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );
  }

  if (tab === 'beoordelingen') {
    const { data } = await client.from('reviews').select('id, rating, body, status, created_at, painters(company_name), jobs(title)').order('created_at', { ascending: false }).limit(200);
    content = !data || data.length === 0 ? <div className="empty">Nog geen beoordelingen.</div> : (
      <div className="list">
        {data.map((r: any) => (
          <div key={r.id} className="item">
            <div>
              <h3>{r.painters?.company_name}: {r.rating} van 5</h3>
              <div className="meta"><span>{r.jobs?.title}</span><span>{new Date(r.created_at).toLocaleDateString('nl-NL')}</span></div>
              {r.body && <p style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{r.body}</p>}
            </div>
            <form action={toggleReview}>
              <input type="hidden" name="review_id" value={r.id} />
              <span className={`badge ${r.status === 'published' ? 'badge-green' : ''}`}>{r.status === 'published' ? 'Zichtbaar' : 'Verborgen'}</span>{' '}
              <button className="btn btn-ghost btn-sm">{r.status === 'published' ? 'Verbergen' : 'Weer tonen'}</button>
            </form>
          </div>
        ))}
      </div>
    );
  }
  if (tab === 'beveiliging') {
    const onlyContact = sp.soort === 'contact';
    let q = client.from('security_log').select('*').order('at', { ascending: false }).limit(150);
    if (onlyContact) q = q.eq('action', 'contact_geblokkeerd');
    const { data } = await q;
    const label: Record<string, [string, string]> = {
      admin_inlog: ['Inlog beheer', 'badge-orange'], inlog: ['Inlog', ''], inlog_mislukt: ['Mislukte inlog', 'badge-yellow'],
      gegevens_bekeken: ['Gegevens bekeken', ''], alarm: ['Alarm', 'badge-red'],
      contact_geblokkeerd: ['Contactgegevens geweigerd', 'badge-yellow'],
      tweestaps_ok: ['Tweestaps bevestigd', ''], tweestaps_mislukt: ['Tweestaps mislukt', 'badge-yellow'],
    };
    content = (
      <>
        <p className="small muted">
          Alle inlogs, mislukte inlogpogingen en momenten waarop iemand contactgegevens bekeek. Bij elke inlog op het beheer krijg je een mail.
          Een alarm komt bij meer dan 8 mislukte inlogs binnen een uur, of als één account meer dan 40 keer per uur gegevens bekijkt.
          Herken je iets niet? Blokkeer het account in Supabase en volg het datalekprotocol.
        </p>
        <p className="small muted">
          Probeert iemand vóór de keuze een telefoonnummer, e-mailadres, link of app te delen, dan weigert de site de tekst en staat de poging
          hier als &ldquo;Contactgegevens geweigerd&rdquo;, met wat er geprobeerd werd. Bij 3 pogingen binnen 7 dagen krijg je een alarm.{' '}
          {onlyContact ? <Link href="/admin?tab=beveiliging">Toon alles</Link> : <Link href="/admin?tab=beveiliging&soort=contact">Toon alleen contactpogingen</Link>}
        </p>
        {!data || data.length === 0 ? <div className="empty">Nog niets gelogd.</div> : (
          <table className="table">
            <thead><tr><th>Tijd</th><th>Wat</th><th>Account</th><th>Details</th><th>IP-adres</th></tr></thead>
            <tbody>
              {data.map((e: any) => (
                <tr key={e.id}>
                  <td className="small">{new Date(e.at).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td><span className={`badge ${label[e.action]?.[1] ?? ''}`}>{label[e.action]?.[0] ?? e.action}</span></td>
                  <td className="small">{e.email || '–'}</td>
                  <td className="small">{e.detail}</td>
                  <td className="small muted">{e.ip || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </>
    );
  }

  if (tab === 'matches') {
    const { data } = await client
      .from('responses')
      .select('*, painters(company_name), jobs(title, city, profiles(full_name, phone))')
      .in('status', ['awaiting_payment', 'chosen', 'refunded'])
      .order('selected_at', { ascending: false, nullsFirst: false })
      .limit(100);
    const rows = (data ?? []).sort((a: any, b: any) => Number(b.report_status === 'open') - Number(a.report_status === 'open'));
    content = rows.length === 0 ? <div className="empty">Nog geen leads.</div> : (
      <>
        <p className="small muted">Meldingen van schilders staan bovenaan. Controleer ze (bel eventueel de klant) en betaal terug of wijs af. Terugbetalen stort {eur(inclVat(LEAD_PRICE_CENTS))} terug via Mollie en maakt een creditnota; de schilder krijgt automatisch bericht.</p>
        <table className="table">
          <thead><tr><th>Gekozen</th><th>Klus</th><th>Schilder</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r: any) => (
              <tr key={r.id}>
                <td>{r.selected_at || r.chosen_at ? new Date(r.selected_at ?? r.chosen_at).toLocaleDateString('nl-NL') : '–'}</td>
                <td>{r.jobs?.title}<div className="small muted">{placeName(r.jobs?.city)} · {r.jobs?.profiles?.full_name} {reveal(r.id, r.jobs?.profiles?.phone, 'phone')} {showLink(r.id)}</div></td>
                <td>{r.painters?.company_name}</td>
                <td>{r.status === 'awaiting_payment' ? <span className="badge badge-orange">Wacht op betaling</span> : r.status === 'chosen' ? <span className="badge badge-green">Betaald</span> : <span className="badge">Terugbetaald</span>}</td>
                <td>
                  {r.report_status === 'open' && (
                    <div className="alert alert-warn" style={{ marginBottom: 8, padding: '8px 10px' }}>
                      <strong>Melding:</strong> {r.report_reason}{r.report_note ? ` · ${r.report_note}` : ''}
                    </div>
                  )}
                  {r.status === 'chosen' ? (
                    <div className="row">
                      <form action={refundMatch}><input type="hidden" name="id" value={r.id} /><button className="btn btn-ghost btn-sm">Terugbetalen</button></form>
                      {r.report_status === 'open' && (
                        <form action={rejectReport}><input type="hidden" name="id" value={r.id} /><button className="btn btn-red btn-sm">Melding afwijzen</button></form>
                      )}
                    </div>
                  ) : null}
                  {r.report_status === 'afgewezen' && <span className="badge" style={{ marginLeft: 6 }}>Melding afgewezen</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );
  }

  return (
    <DashShell title="Beheer" icon="shield" menu={await adminMenu()} active={tab === 'schilders' ? '/admin' : `/admin?tab=${tab}`}>
      <div className="dash-head">
        <div><div className="muted small">Beheer</div><h1>SchilderConnect admin</h1></div>
      </div>
      <div className="stack">
        {quickLoginOn() && (
          <div className="alert alert-info">
            Testfase: {QUICK_LOGIN_EMAIL} kan inloggen zonder wachtwoord. Dit gaat vanzelf uit met een live Mollie-sleutel; haal het vóór de livegang weg (lib/quickLogin.ts).
          </div>
        )}
        <Flash code={sp.m} />
        <div className="grid grid-4">
          <div className="stat"><div className="num">{pendingCount ?? 0}</div><div className="lbl">Schilders wachten op controle</div></div>
          <div className="stat"><div className="num">{openJobs ?? 0}</div><div className="lbl">Open opdrachten</div></div>
          <div className="stat"><div className="num">{reports ?? 0}</div><div className="lbl">Meldingen te beoordelen</div></div>
          <div className="stat"><div className="num">{eur(revenue)}</div><div className="lbl">Omzet deze maand excl. btw ({leadsThisMonth} leads)</div></div>
        </div>
        <div className="table-wrap">{content}</div>
      </div>
    </DashShell>
  );
}
