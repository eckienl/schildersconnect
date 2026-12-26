import Link from 'next/link';
import { COMPANY } from '@/lib/site';
import { LAUNCH_CONSENT } from '@/lib/launch';

export const metadata = {
  title: 'SchildersConnect gaat binnenkort open',
  description: 'Het platform voor schilderwerk. Straks kun je hier een schilderklus plaatsen en kunnen schilders erop reageren.',
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  mail: 'Vul een geldig e-mailadres in.',
  akkoord: 'Zet het vinkje aan, dan mogen we je mailen.',
  later: 'Het lukte even niet. Probeer het over een paar minuten opnieuw.',
};

export default async function Page({ searchParams }: { searchParams: Promise<{ aangemeld?: string; fout?: string }> }) {
  const sp = await searchParams;
  const error = ERRORS[sp.fout ?? ''];
  return (
    <div className="soon">
      <div className="soon-text">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="soon-logo" src="/img/sc-logo-wit.png?v=4" width={948} height={181} alt="SchildersConnect" />
        <div className="soon-main">
          <h1>Nog even de laatste laag</h1>
          <p className="soon-lead">We bouwen aan SchildersConnect: een platform waar je straks een schilderklus kunt plaatsen en waar schilders op klussen kunnen reageren. We zijn nog niet open. Laat je e&#8209;mailadres achter, dan mailen we je zodra we live zijn.</p>
          {sp.aangemeld ? (
            <div className="soon-done" role="status"><strong>Gelukt.</strong> We hebben je een bevestiging gemaild. Je hoort van ons zodra we live zijn.</div>
          ) : (
            <form className="soon-form" method="post" action="/api/binnenkort">
              {error && <p className="soon-error" role="alert">{error}</p>}
              <fieldset>
                <legend>Ben je klant of schilder?</legend>
                <label><input type="radio" name="kind" value="klant" defaultChecked /><span>Ik ben klant</span></label>
                <label><input type="radio" name="kind" value="schilder" /><span>Ik ben schilder</span></label>
              </fieldset>
              <label className="soon-field"><span>E-mailadres</span><input type="email" name="email" required maxLength={200} autoComplete="email" placeholder="naam@voorbeeld.nl" /></label>
              <div className="soon-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <label className="soon-consent"><input type="checkbox" name="akkoord" value="ja" required /><span>{LAUNCH_CONSENT} Lees de <Link href="/privacy">privacyverklaring</Link>.</span></label>
              <button className="btn btn-orange">Mail mij bij de start</button>
              <p className="soon-note">Aanmelden is gratis en verplicht je tot niets. SchildersConnect brengt klanten en schilders met elkaar in contact. We kunnen niet garanderen dat er op elke klus een reactie komt, of dat er altijd klussen beschikbaar zijn.</p>
            </form>
          )}
        </div>
        <p className="soon-foot"><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><Link href="/privacy">Privacy</Link></p>
      </div>
      <picture className="soon-photo">
        <source media="(max-width: 899px)" srcSet="/img/binnenkort-klein.jpg" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/binnenkort.jpg" width={1080} height={1240} alt="Een half geverfde blauwe muur met een ladder en een emmer verf ervoor" />
      </picture>
    </div>
  );
}
