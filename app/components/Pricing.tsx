import Link from 'next/link';
import { LEAD_PRICE_CENTS, PAY_WINDOW_HOURS, eur, exVat, inclVat } from '@/lib/config';

/** The whole price model on one row: free to join and respond, one fixed price per lead, no subscription. */
export function Pricing() {
  return (
    <div className="pricing" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', maxWidth: 980, margin: '0 auto' }}>
      <div className="price-card">
        <div className="ph">Aanmelden en reageren</div>
        <div className="pb">
          <div className="amount">€ 0</div>
          <div className="per">altijd gratis</div>
          <ul>
            <li>Gratis bedrijfsprofiel na controle</li>
            <li>Onbeperkt reageren op opdrachten</li>
            <li>Opdrachten uit heel Nederland</li>
          </ul>
          <Link href="/registreren?rol=schilder" className="btn btn-ghost btn-block">Gratis aanmelden</Link>
        </div>
      </div>
      <div className="price-card hl">
        <span className="ribbon">Alleen als de klant jou kiest</span>
        <div className="ph">Per lead</div>
        <div className="pb">
          <div className="amount">{eur(exVat(LEAD_PRICE_CENTS))}</div>
          <div className="per">excl. btw · {eur(inclVat(LEAD_PRICE_CENTS))} incl. btw</div>
          <ul>
            <li>Eén vaste prijs, voor elke klus</li>
            <li>Betalen met iDEAL, binnen {PAY_WINDOW_HOURS} uur na de keuze</li>
            <li>Direct naam, telefoon, e-mail en adres</li>
            <li>Geld terug bij een nep- of onbereikbare klant</li>
          </ul>
          <Link href="/registreren?rol=schilder" className="btn btn-block">Start gratis</Link>
        </div>
      </div>
      <div className="price-card dark">
        <div className="ph">Abonnement</div>
        <div className="pb">
          <div className="amount">Geen</div>
          <div className="per">geen vaste kosten, geen tegoed</div>
          <ul>
            <li>Geen maandbedrag</li>
            <li>Geen tegoed vooraf</li>
            <li>Stoppen wanneer je wilt</li>
          </ul>
          <Link href="/voor-schilders" className="btn btn-navy btn-block">Zo werkt het</Link>
        </div>
      </div>
    </div>
  );
}
