import Link from 'next/link';
import { JOB_TYPES, leadPriceText } from '@/lib/config';
import { TYPE_ICON } from '@/lib/jobIcons';
import { costGuideForType } from '@/lib/costGuides';
import { slugify } from '@/lib/places';
import { priceRange } from './schilders/PlaceContent';
import { Icon } from './components/Icon';
import { Flash } from './components/Flash';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Schilder nodig? Vergelijk gratis gescreende schilders | SchildersConnect',
  description: 'Plaats gratis je schilderklus en ontvang reacties en prijsindicaties van gescreende schilders uit jouw regio. Jij kiest zelf met wie je verder gaat. In heel Nederland.',
  alternates: { canonical: '/' },
};

const PICK = JOB_TYPES.filter((t) => t !== 'Overig');
const CITIES = ['Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Eindhoven', 'Groningen', 'Tilburg', 'Almere', 'Breda', 'Nijmegen', 'Apeldoorn', 'Haarlem', 'Arnhem', 'Amersfoort', 'Zwolle', 'Maastricht'];
const STEPS: [string, string][] = [
  ['Beschrijf je klus', 'Kies wat er geschilderd moet worden, vul de maten in en voeg eventueel foto’s toe. Dat duurt een paar minuten.'],
  ['Ontvang reacties', 'Gescreende schilders uit de buurt reageren met een bericht en een prijsindicatie. Je naam en nummer blijven afgeschermd.'],
  ['Kies zelf', 'Vergelijk de reacties en kies de schilder die bij je past. Alleen hij krijgt je contactgegevens.'],
];

export default async function Home({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      {sp.demo && (
        <div className="container" style={{ paddingTop: 16 }}>
          <Flash code={sp.demo === 'reset' ? 'demo_reset' : 'demo_fout'} />
        </div>
      )}

      <section className="h-hero">
        <div className="container h-hero-grid">
          <div>
            <h1 className="h-title">Een goede schilder vinden, zonder gedoe</h1>
            <p className="h-lead">Plaats je klus, ontvang reacties van gescreende schilders uit de buurt en kies zelf met wie je verder gaat.</p>

            <div className="h-picker">
              <p className="h-picker-label">Wat moet er geschilderd worden?</p>
              <div className="h-tiles">
                {PICK.map((t) => (
                  <Link key={t} href={`/klus-plaatsen?soort=${encodeURIComponent(t)}`} className="h-tile">
                    <Icon name={TYPE_ICON[t] ?? 'roller'} size={24} />
                    <span>{t.replace(' / ', ' & ')}</span>
                  </Link>
                ))}
              </div>
              <Link href="/klus-plaatsen" className="h-other">Iets anders? Beschrijf je klus <Icon name="arrow" size={16} /></Link>
            </div>

            <ul className="h-trust">
              <li><Icon name="shield" size={18} />Schilders gecontroleerd op KvK en verzekering</li>
              <li><Icon name="user" size={18} />Alleen de schilder die jij kiest krijgt je gegevens</li>
              <li><Icon name="check" size={18} />Kosteloos voor opdrachtgevers</li>
            </ul>
          </div>

          <aside className="h-example" aria-label="Voorbeeld van een reactie">
            <div className="h-example-tag">Voorbeeld</div>
            <div className="h-example-card">
              <div className="h-example-head">
                <span className="h-avatar">VD</span>
                <div><strong>Van Dijk Schilderwerken</strong><span>Utrecht · gescreend</span></div>
              </div>
              <p>Goedemiddag, wij kunnen over twee weken starten en zijn in drie dagen klaar, inclusief afplakken en opruimen. Graag kom ik eerst even kijken.</p>
              <div className="h-example-foot"><span>Prijsindicatie</span><strong>€ 1.650 incl. btw</strong></div>
              <span className="btn btn-block" aria-hidden="true">Kies deze schilder</span>
            </div>
            <div className="h-example-card h-example-back" aria-hidden="true" />
          </aside>
        </div>
      </section>

      <section className="h-section" id="hoe-werkt-het">
        <div className="container">
          <h2 className="h-h2">Zo werkt het</h2>
          <ol className="h-steps">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="h-step-num">{i + 1}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ol>
          <Link href="/klus-plaatsen" className="btn btn-lg h-hide-mobile">Plaats je klus</Link>
        </div>
      </section>

      <section className="h-section h-soft">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Wat kost een schilder?</h2>
            <p className="h-muted">Indicatie per m², inclusief materiaal en btw. De echte prijs hangt af van de ondergrond, de staat van het werk en de bereikbaarheid. Klik op een soort werk voor rekenvoorbeelden en tips.</p>
            <Link href="/kosten" className="link-arrow">Alle prijzen <Icon name="arrow" size={16} /></Link>
          </div>
          <ul className="h-prices">
            {PICK.map((t) => (
              <li key={t}>
                <Link href={costGuideForType(t) ? `/kosten/${costGuideForType(t)!.slug}` : `/klus-plaatsen?soort=${encodeURIComponent(t)}`}>
                  <span><Icon name={TYPE_ICON[t] ?? 'roller'} size={20} />{t.replace(' / ', ' & ')}</span>
                  <strong>{priceRange(t)} <small>per m²</small></strong>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h-section" id="zakelijk">
        <div className="container">
          <div className="h-business">
            <div>
              <h2 className="h-h2" style={{ color: '#fff' }}>Bedrijfspand, VvE of complex laten schilderen?</h2>
              <p style={{ margin: 0, opacity: 0.85 }}>Plaats een zakelijke opdracht en ontvang reacties van schildersbedrijven die gewend zijn aan grotere projecten en meerjarig onderhoud.</p>
            </div>
            <Link href={`/klus-plaatsen?soort=${encodeURIComponent('Zakelijk / bedrijfspand')}`} className="btn btn-lg">Zakelijke opdracht plaatsen</Link>
          </div>
        </div>
      </section>

      <section className="h-section h-soft">
        <div className="container">
          <div className="h-head">
            <h2 className="h-h2">Schilder in de buurt</h2>
            <Link href="/schilders" className="link-arrow">Alle plaatsen <Icon name="arrow" size={16} /></Link>
          </div>
          <ul className="h-cities">
            {CITIES.map((c) => (
              <li key={c}><Link href={`/schilders/${slugify(c)}`}>Schilder {c}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h-section" id="voor-schilders">
        <div className="container">
          <div className="h-painters">
            <div>
              <h2 className="h-h2">Ben je schilder?</h2>
              <p className="h-muted" style={{ margin: 0 }}>Reageer op opdrachten uit jouw regio. Kiest een klant jou, dan betaal je {leadPriceText()} per lead.</p>
            </div>
            <div className="h-painters-actions">
              <Link href="/registreren?rol=schilder" className="btn btn-navy">Aanmelden als schilder</Link>
              <Link href="/voor-schilders" className="link-arrow">Zo werkt het <Icon name="arrow" size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mobile-cta">
        <Link href="/klus-plaatsen" className="btn btn-lg btn-block">Plaats je klus</Link>
      </div>
    </>
  );
}
