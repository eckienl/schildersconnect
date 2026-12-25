import { COMPANY } from '@/lib/site';
import { setPreview, setSiteOpen } from './actions';

export function LaunchBox({ open, customers, painters }: { open: boolean; customers: number; painters: number }) {
  if (open) {
    return (
      <details className="confirm">
        <summary>De site staat open voor iedereen. Weer dichtzetten?</summary>
        <form action={setSiteOpen} className="confirm-box">
          <input type="hidden" name="open" value="nee" />
          <p>Bezoekers zien dan weer alleen de pagina &ldquo;binnenkort&rdquo;. Wie is ingelogd, kan gewoon verder.</p>
          <button className="btn btn-red btn-sm">Ja, dichtzetten</button>
        </form>
      </details>
    );
  }
  return (
    <section className="card launch">
      <h2>De site is nog dicht voor bezoekers</h2>
      <p>Zij zien alleen de pagina &ldquo;binnenkort&rdquo;. Jij ziet alles zolang je bent ingelogd.</p>
      <p><strong>Willen een mail bij de start:</strong> {customers} {customers === 1 ? 'klant' : 'klanten'} en {painters} {painters === 1 ? 'schilder' : 'schilders'}.</p>
      <p className="small muted">Nog regelen voor de start: {COMPANY.address.startsWith('[') ? 'vestigingsadres invullen (verplicht op facturen), ' : ''}voorwaarden en privacyverklaring laten nakijken, live-sleutel van Mollie.</p>
      <div className="row">
        <a className="btn btn-ghost btn-sm" href="/binnenkort" target="_blank">Bekijk de pagina</a>
        <form action={setPreview}><button className="btn btn-ghost btn-sm">Test als bezoeker in deze browser</button></form>
      </div>
      <details className="confirm">
        <summary>Site live zetten</summary>
        <form action={setSiteOpen} className="confirm-box">
          <input type="hidden" name="open" value="ja" />
          <p>Binnen een minuut kan iedereen de hele site gebruiken: klussen plaatsen, aanmelden en betalen.</p>
          <button className="btn btn-orange btn-sm">Ja, zet de site live</button>
        </form>
      </details>
    </section>
  );
}
