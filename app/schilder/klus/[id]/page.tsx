import Link from 'next/link';
import { placeName } from '@/lib/sanitize';
import { notFound, redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { logDataView } from '@/lib/security';
import { budgetLabel } from '@/lib/budget';
import { PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';
import { expireUnpaidLeads } from '@/lib/leads';
import { syncMolliePayment } from '@/lib/payments';
import { Flash } from '@/app/components/Flash';
import { DashShell } from '@/app/components/DashShell';
import { Done } from '@/app/components/Done';
import { Icon } from '@/app/components/Icon';
import { painterMenu } from '@/lib/menus';
import { JobDetails } from '@/app/components/JobDetails';
import { payLead, reportMatch, respond } from '../../actions';
import { ratingsFor } from '@/lib/reviews';
import { RatingOrNew } from '@/app/components/Stars';

export const dynamic = 'force-dynamic';

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string; betaling?: string }> }) {
  const { id } = await params;
  const { m, betaling } = await searchParams;
  const { profile, painter } = await requireProfile(`/schilder/klus/${id}`, 'schilder');
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  const client = db();

  // Back from iDEAL: ask Mollie directly, so the contact details show up right away (the webhook may be a few seconds late).
  if (betaling) {
    const { data: purchase } = await client.from('purchases').select('id, status, mollie_payment_id').eq('id', betaling).eq('painter_id', painter.id).maybeSingle();
    if (purchase?.mollie_payment_id && purchase.status !== 'paid') {
      const status = await syncMolliePayment(purchase.mollie_payment_id).catch(() => 'unknown');
      redirect(`/schilder/klus/${id}?m=${status === 'paid' ? 'lead_betaald' : status === 'cancelled' ? 'betaling_mislukt' : 'betaling_wacht'}`);
    }
    redirect(`/schilder/klus/${id}?m=${purchase?.status === 'paid' ? 'lead_betaald' : 'betaling_wacht'}`);
  }

  await expireUnpaidLeads();
  const { data: job } = await client.from('jobs').select('*, profiles(full_name, phone, email)').eq('id', id).maybeSingle();
  if (!job || job.status === 'removed') notFound();
  const { data: mine } = await client.from('responses').select('*').eq('job_id', id).eq('painter_id', painter.id).maybeSingle();
  const myRating = (await ratingsFor([painter.id])).get(painter.id);
  // Lapsed choices that count towards a pause (within 90 days, since the last pause).
  const since = new Date(Math.max(Date.now() - 90 * 864e5, painter.paused_at ? new Date(painter.paused_at).getTime() : 0)).toISOString();
  const { count: lapsed } = await client.from('responses').select('id', { count: 'exact', head: true }).eq('painter_id', painter.id).eq('status', 'expired').gt('selected_at', since);
  if (mine?.status === 'chosen') await logDataView(profile, `contactgegevens klant bij klus ${id}`);
  const { data: invoice } = mine
    ? await client.from('purchases').select('id, invoice_number').eq('response_id', mine.id).eq('kind', 'lead').in('status', ['paid', 'refunded']).maybeSingle()
    : { data: null };

  return (
    <DashShell title="Schildersaccount" icon="roller" menu={await painterMenu(painter)} active="/schilder/opdrachten">
      <Link href="/schilder/opdrachten" className="back"><Icon name="back" size={16} /> Beschikbare opdrachten</Link>
      <div className="dash-head">
        <div>
          <h1>{job.title}</h1>
          <div className="meta"><span>{placeName(job.city)}</span><span>Geplaatst {new Date(job.created_at).toLocaleDateString('nl-NL')}</span></div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="small muted">{budgetLabel(job).startsWith('Richtprijs') ? 'Richtprijs klant' : 'Budget klant'}</div>
          <strong>{budgetLabel(job).replace(/^(Budget|Richtprijs klant): /, '')}</strong>
          <div className="small muted">Lead: {leadPriceText()}, alleen als de klant jou kiest</div>
        </div>
      </div>
      <div className="stack">
        <Flash code={m} />
        {m === 'gereageerd' && <Done lines={['Je reactie', 'is verstuurd']} small param="m" />}

        {mine?.status === 'awaiting_payment' && (
          <div className="card" style={{ borderColor: 'var(--orange)', borderWidth: 2 }}>
            <h2 style={{ fontSize: '1.4rem', margin: '0 0 6px' }}>De klant kiest jou: bevestig en ontvang de contactgegevens</h2>
            <p style={{ margin: '0 0 14px' }}>
              {job.profiles?.full_name?.split(' ')[0] ?? 'De klant'} wil met jou in contact komen. Betaal de lead van <strong>{leadPriceText()}</strong> via
              iDEAL en je ziet direct naam, telefoonnummer, e-mail en adres. Bevestig uiterlijk <strong>{deadline(mine.selected_at)}</strong>; daarna
              vervalt de keuze. Een lead is contact met een klant die jou koos, geen gegarandeerde opdracht.
            </p>
            <form action={payLead}>
              <input type="hidden" name="response_id" value={mine.id} />
              <button className="btn btn-lg">Bevestigen en betalen met iDEAL</button>
            </form>
            <p className="small muted" style={{ margin: '12px 0 0' }}>Je ontvangt direct een factuur.</p>
          </div>
        )}

        {mine?.status === 'chosen' && (
          <div className="alert alert-success">
            <strong>Contact met de klant.</strong> {job.profiles?.full_name}: <a href={`tel:${job.profiles?.phone}`}>{job.profiles?.phone}</a> ·{' '}
            <a href={`mailto:${job.profiles?.email}`}>{job.profiles?.email}</a> · {job.postcode} {placeName(job.city)}. Neem snel contact op.
            {invoice && <> <Link href={`/factuur/${invoice.id}`}>Factuur {invoice.invoice_number}</Link></>}
          </div>
        )}

        <div className="card"><JobDetails job={job} showFullPostcode={mine?.status === 'chosen'} /></div>

        {mine ? (
          <div className="card">
            <h3>Jouw reactie</h3>
            {mine.status !== 'chosen' && (
              <div className="seen-as">
                <span className="small muted">Zo ziet de klant je:</span>
                <strong>Schilder uit {placeName(painter.city ?? '')}</strong>
                <RatingOrNew rating={myRating} />
                <span className="small muted">Je bedrijfsnaam ziet de klant pas als je bevestigd en betaald hebt.</span>
              </div>
            )}
            <p style={{ whiteSpace: 'pre-wrap' }}>{mine.message}</p>
            {mine.price_indication && <p className="small muted">Prijsindicatie: {mine.price_indication}</p>}

            {mine.status === 'sent' && (
              <div className="alert alert-info">Wacht op de klant. Je betaalt alleen als de klant jou kiest: {leadPriceText()}.</div>
            )}
            {mine.status === 'declined' && (
              <div className="alert alert-info">De klant gaat niet verder met jouw reactie. Je hebt niets betaald. Bedankt voor je reactie.</div>
            )}
            {mine.status === 'expired' && (
              <div className="alert alert-info">De klant had jou gekozen, maar je hebt niet binnen {PAY_WINDOW_HOURS} uur bevestigd. De klant kan je opnieuw kiezen.</div>
            )}
            {mine.status === 'refunded' && (
              <div className="alert alert-info">Deze lead is terugbetaald; je ontvangt een creditnota in je betalingen.</div>
            )}
            {mine.status === 'chosen' && (
              mine.report_status ? (
                <div className="alert alert-info" style={{ marginTop: 12 }}>
                  Je melding ({mine.report_reason}) is {mine.report_status === 'open' ? 'in behandeling' : mine.report_status === 'teruggeboekt' ? 'toegekend: het bedrag is teruggestort' : 'beoordeeld en niet toegekend'}.
                </div>
              ) : (
                <details style={{ marginTop: 12 }}>
                  <summary className="link-arrow" style={{ cursor: 'pointer' }}>Nepaanvraag of misbruik melden</summary>
                  <form action={reportMatch} className="form" style={{ marginTop: 12 }}>
                    <input type="hidden" name="response_id" value={mine.id} />
                    <input type="hidden" name="job_id" value={job.id} />
                    <div className="field">
                      <label htmlFor="reason">Wat is er aan de hand?</label>
                      <select id="reason" name="reason" required defaultValue="">
                        <option value="" disabled>Kies…</option>
                        <option>Contactgegevens kloppen niet</option>
                        <option>Nepaanvraag of geen echte opdracht</option>
                        <option>Opdracht klopt duidelijk niet met de omschrijving</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="note">Toelichting</label>
                      <textarea id="note" name="note" placeholder="Wanneer heb je contact gezocht, wat klopt er niet?" />
                    </div>
                    <p className="small muted" style={{ margin: 0 }}>We gebruiken meldingen om misbruik aan te pakken. Een melding geeft geen recht op terugbetaling.</p>
                    <button className="btn btn-ghost">Melding versturen</button>
                  </form>
                </details>
              )
            )}
          </div>
        ) : job.status !== 'open' ? (
          <div className="alert alert-info">Deze klus is gesloten.</div>
        ) : (
          <div className="card">
            <h3>Reageer gratis</h3>
            <p className="small muted">
              Reageren kost niets. Kiest de klant jou, dan bevestig je met een betaling van <strong>{leadPriceText()}</strong> en krijgen jullie
              elkaars contactgegevens. Telefoonnummers, e-mailadressen en links worden uit je bericht gefilterd; contact buiten het platform om
              vóór een keuze van de klant is niet toegestaan.
            </p>
            {(lapsed ?? 0) >= 2 && (
              <div className="alert alert-warn" role="status">
                <strong>Let op: je hebt al {lapsed} keer een keuze van een klant laten verlopen.</strong> Reageer alleen als je deze klus echt wilt doen.
                Kiest de klant jou en bevestig je niet binnen {PAY_WINDOW_HOURS} uur, dan staat je account 14 dagen op pauze en kun je niet reageren op nieuwe klussen.
              </div>
            )}
            <form action={respond} className="form">
              <input type="hidden" name="job_id" value={job.id} />
              <div className="field">
                <label htmlFor="message">Je bericht aan de klant</label>
                <textarea id="message" name="message" minLength={20} maxLength={1500} required placeholder="Stel jezelf kort voor, hoe je het zou aanpakken en wanneer je kunt beginnen." />
              </div>
              <div className="field">
                <label htmlFor="price_indication">Prijsindicatie (optioneel)</label>
                <input id="price_indication" name="price_indication" type="text" maxLength={60} placeholder="Bijv. € 1.450 incl. btw, of € 32 per m²" />
              </div>
              <button className="btn btn-lg">Reactie versturen</button>
            </form>
          </div>
        )}
      </div>
    </DashShell>
  );
}

function deadline(selectedAt: string | null) {
  const d = new Date(new Date(selectedAt ?? Date.now()).getTime() + PAY_WINDOW_HOURS * 3600 * 1000);
  return d.toLocaleString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
}
