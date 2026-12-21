import Link from 'next/link';
import { publicStats } from '@/lib/stats';
import { LEAD_PRICE_CENTS, PAY_WINDOW_HOURS, eur, exVat, leadPriceText } from '@/lib/config';
import { Icon } from '../components/Icon';
import { Pricing } from '../components/Pricing';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const stats = await publicStats();
  return (
    <>
      <section className="hero">
        <div className="container" style={{ padding: '60px 24px' }}>
          <span className="badge badge-orange">Voor schilders</span>
          <h1 style={{ marginTop: 14, fontSize: 'clamp(2rem,4vw,2.9rem)' }}>
            Reageer gratis.<br />Betaal alleen als de klant <span className="accent">jou kiest</span>.
          </h1>
          <p className="lead" style={{ maxWidth: 640, opacity: 0.9 }}>
            Geen abonnement, geen tegoed vooraf en één vaste prijs per lead: {eur(exVat(LEAD_PRICE_CENTS))} excl. btw. Nu {stats.openJobs} open
            opdrachten in Nederland.
          </p>
          <div className="row" style={{ marginTop: 22 }}>
            <Link href="/registreren?rol=schilder" className="btn btn-lg">Gratis aanmelden</Link>
            <Link href="/opdrachten" className="btn btn-lg btn-outline-light">Bekijk aantallen opdrachten</Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="grid grid-4">
            {[
              ['user', 'Aanmelden', 'Account aanmaken en je bedrijfsgegevens invullen: KvK, verzekering, werkgebied.'],
              ['shield', 'Wij screenen', 'Binnen 2 werkdagen gecontroleerd op KvK en verzekering. Daarna zie je alle opdrachten.'],
              ['chat', 'Gratis reageren', 'Reageer op opdrachten met een bericht en prijsindicatie. Zoveel als je wilt.'],
              ['handshake', 'Lead', `Kiest de klant jou? Bevestig binnen ${PAY_WINDOW_HOURS} uur met een iDEAL-betaling van ${leadPriceText()} en je krijgt direct zijn contactgegevens.`],
            ].map(([icon, title, text], i) => (
              <div key={title} className="card">
                <div className="row" style={{ gap: 10, marginBottom: 8 }}>
                  <span className="step-num" style={{ margin: 0 }}>{i + 1}</span>
                  <span style={{ color: 'var(--orange)' }}><Icon name={icon} size={26} /></span>
                </div>
                <h3>{title}</h3>
                <p className="muted small" style={{ margin: 0 }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section band">
        <div className="container">
          <h2 className="center">Wat kost het?</h2>
          <p className="center muted" style={{ maxWidth: 680, margin: '0 auto 28px' }}>
            Eén prijs voor elke klus, klein of groot: {leadPriceText()} per lead. Een lead is een klant die jou zelf heeft gekozen
            uit de reacties, niet een adres dat ook naar vijf anderen gaat. Per opdracht kiest een klant maximaal 3 schilders.
          </p>
          <Pricing />
          <p className="small muted center" style={{ marginTop: 16 }}>
            Een lead betekent dat je de contactgegevens krijgt van een klant die jou koos. Of je de opdracht krijgt, hangt af van jouw
            offerte en het gesprek met de klant; dat kan SchildersConnect niet garanderen. Je krijgt je geld terug als de klant nep of
            onbereikbaar blijkt, of als de opdracht duidelijk niet klopt met de omschrijving.
          </p>
        </div>
      </section>
    </>
  );
}
