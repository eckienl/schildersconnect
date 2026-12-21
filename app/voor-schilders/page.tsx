import Link from 'next/link';
import { LEAD_PRICE_CENTS, MAX_RESPONSES_PER_JOB, PAY_WINDOW_HOURS, eur, exVat, inclVat } from '@/lib/config';
import { Icon } from '../components/Icon';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Voor schilders: € 25 per lead – SchildersConnect',
  description: 'Reageer gratis op schilderopdrachten in jouw regio. Kiest de klant jou, dan betaal je € 25 excl. btw per lead. Geen abonnement.',
};

export default async function Page() {
  const price = eur(exVat(LEAD_PRICE_CENTS));
  const steps: [string, string][] = [
    ['Meld je aan', 'Maak een account en vul je bedrijfsgegevens in: KvK, verzekering en werkgebied.'],
    ['Wij controleren je', 'Binnen 2 werkdagen kijken we je KvK-inschrijving en verzekering na. Daarna zie je de opdrachten.'],
    ['Reageer op opdrachten', `Stuur een bericht met een prijsindicatie. Per opdracht reageren maximaal ${MAX_RESPONSES_PER_JOB} schilders.`],
    ['De klant kiest jou', `Bevestig binnen ${PAY_WINDOW_HOURS} uur met iDEAL (${price} excl. btw). Direct daarna zie je naam, telefoon, e-mail en adres.`],
  ];
  return (
    <>
      <section className="h-hero">
        <div className="container h-hero-grid">
          <div>
            <p className="h-eyebrow">Voor schilders</p>
            <h1 className="h-title">Betaal alleen als de klant jou kiest</h1>
            <p className="h-lead">Reageer op schilderopdrachten in jouw regio. Pas als een klant jou uitkiest, betaal je {price} excl. btw voor zijn contactgegevens.</p>
            <div className="h-actions">
              <Link href="/registreren?rol=schilder" className="btn btn-lg">Aanmelden als schilder</Link>
              <Link href="/veelgestelde-vragen" className="link-arrow">Veelgestelde vragen <Icon name="arrow" size={16} /></Link>
            </div>
          </div>
          <aside className="h-price-card" aria-label="Prijs per lead">
            <span>Prijs per lead</span>
            <strong>{price}</strong>
            <small>excl. btw · {eur(inclVat(LEAD_PRICE_CENTS))} incl. btw</small>
            <ul>
              <li><Icon name="check" size={18} />Reageren is gratis</li>
              <li><Icon name="check" size={18} />Elke klus dezelfde prijs</li>
              <li><Icon name="check" size={18} />Factuur bij elke betaling</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="h-section">
        <div className="container">
          <h2 className="h-h2">Zo werkt het</h2>
          <ol className="h-steps h-steps-4">
            {steps.map(([title, text], i) => (
              <li key={title}><span className="h-step-num">{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="h-section h-soft">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Wat is een lead?</h2>
            <p className="h-muted">Een lead is een klant die jou zelf heeft gekozen uit de reacties op zijn opdracht. Je krijgt dan zijn naam, telefoonnummer, e-mailadres en adres.</p>
          </div>
          <div className="h-note">
            <h3><Icon name="shield" size={20} />Geld terug als het niet klopt</h3>
            <p>Blijkt de klant nep of onbereikbaar, of klopt de opdracht duidelijk niet met de omschrijving? Dan krijg je je geld terug. Of je de opdracht krijgt, hangt af van jouw offerte en het gesprek met de klant; dat kunnen wij niet garanderen.</p>
          </div>
        </div>
      </section>

      <section className="h-section">
        <div className="container">
          <div className="h-business">
            <div>
              <h2 className="h-h2" style={{ color: '#fff' }}>Klaar om te beginnen?</h2>
              <p style={{ margin: 0, opacity: 0.85 }}>Aanmelden kost een paar minuten. Na de controle zie je direct de opdrachten in jouw regio.</p>
            </div>
            <Link href="/registreren?rol=schilder" className="btn btn-lg">Aanmelden als schilder</Link>
          </div>
        </div>
      </section>

      <div className="mobile-cta">
        <Link href="/registreren?rol=schilder" className="btn btn-lg btn-block">Aanmelden als schilder</Link>
      </div>
    </>
  );
}
