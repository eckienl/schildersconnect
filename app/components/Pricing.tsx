import Link from 'next/link';
import { LEAD_PRICE_CENTS, PAY_WINDOW_HOURS, eur, exVat, inclVat } from '@/lib/config';

/** The price model in one block: € 25 per lead, and how a lead comes about. */
export function Pricing() {
  const steps: [string, string][] = [
    ['Klant plaatst een opdracht', 'Met omschrijving, m², foto’s en planning. Je ziet de plaats en de eerste cijfers van de postcode.'],
    ['Jij reageert', 'Met een bericht en een prijsindicatie. Per opdracht reageren maximaal 8 schilders.'],
    ['De klant kiest jou', 'De klant kiest uit de reacties maximaal 3 schilders om offertes te vergelijken. Pas dan is het een lead. Nooit meer dan 3 schilders per klus.'],
    [`Je betaalt ${eur(exVat(LEAD_PRICE_CENTS))}`, `Binnen ${PAY_WINDOW_HOURS} uur via iDEAL, met factuur. Direct daarna zie je naam, telefoon, e-mail en adres.`],
  ];
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="row" style={{ background: 'var(--navy)', color: 'var(--white)', padding: '28px 32px', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: '0.95rem', opacity: 0.8 }}>Prijs per lead</div>
          <div style={{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1.1 }}>{eur(exVat(LEAD_PRICE_CENTS))} <span style={{ fontSize: '1rem', fontWeight: 600, opacity: 0.8 }}>excl. btw</span></div>
          <div style={{ fontSize: '0.95rem', opacity: 0.8 }}>{eur(inclVat(LEAD_PRICE_CENTS))} incl. btw, voor elke klus dezelfde prijs</div>
        </div>
        <Link href="/registreren?rol=schilder" className="btn btn-lg">Aanmelden als schilder</Link>
      </div>
      <ol className="grid grid-4" style={{ listStyle: 'none', margin: 0, padding: '28px 32px', gap: 20 }}>
        {steps.map(([title, text], i) => (
          <li key={title}>
            <span className="step-num" style={{ margin: '0 0 10px' }}>{i + 1}</span>
            <h3 style={{ marginBottom: 6 }}>{title}</h3>
            <p className="muted small" style={{ margin: 0 }}>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
