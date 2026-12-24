import Link from 'next/link';
import { NlMap } from './components/NlMap';
import { JOB_TYPES, leadPriceText } from '@/lib/config';
import { JOB_SLUGS, PROVINCES } from '@/lib/places';
import { costGuideForType } from '@/lib/costGuides';
import { priceRange } from './schilders/PlaceContent';
import { Icon } from './components/Icon';
import { Flash } from './components/Flash';
import { Photo } from './components/Photo';
import { Parallax } from './components/Parallax';
import { HeroSearch } from './components/HeroSearch';
import { BoxLink } from './components/BoxLink';
import { Ticker } from './components/Ticker';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Schilder nodig? Vergelijk gratis gescreende schilders | SchildersConnect',
  description: 'Plaats gratis je schilderklus en ontvang reacties en prijsindicaties van gescreende schilders uit jouw regio. Jij kiest zelf met wie je verder gaat. In heel Nederland.',
  alternates: { canonical: '/' },
};

const POPULAR = ['Muren en plafonds', 'Kozijnen en deuren', 'Buitengevel / houtwerk', 'Compleet huis'];
const slugFor = (t: string) => Object.entries(JOB_SLUGS).find(([, v]) => v === t)?.[0] ?? '';
const nice = (t: string) => t.replace(' / ', ' en ');

export default async function Home({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const sp = await searchParams;
  const types = JOB_TYPES.filter((t) => t !== 'Overig');
  return (
    <>
      {sp.demo && (
        <div className="container" style={{ paddingTop: 16 }}>
          <Flash code={sp.demo === 'reset' ? 'demo_reset' : 'demo_fout'} />
        </div>
      )}

      <section className="m-hero">
        <div className="m-wrap m-hero-grid">
          <div className="m-hero-head">
            <span className="tape">Kosteloos voor opdrachtgevers</span>
            <h1 className="m-display">Strak geschilderd. Zonder zoekwerk.</h1>
          </div>
          <div className="m-hero-side">
            <p className="m-lead">Plaats je klus in twee minuten. Gescreende schilders uit de buurt reageren met een prijsindicatie, en jij kiest er tot 3 voor een offerte.</p>
            <HeroSearch />
            <div className="c-popular m-popular">
              <span>Populair</span>
              <div className="c-popular-list">
                {POPULAR.map((t) => (
                  <Link key={t} href={`/klus-plaatsen?soort=${encodeURIComponent(t)}`} className="c-popular-link">{nice(t)}</Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="m-wrap m-hero-media">
          <Parallax strength={6}>
            <div className="notch">
              <Photo name="hero" alt="Schilder aan het werk aan een gevel" className="m-hero-photo" priority />
              <div className="notch-corner m-hero-note" aria-label="Voorbeeld van een reactie">
                <span className="c-note-tag">Voorbeeld van een reactie</span>
                <strong>Van Dijk Schilderwerken</strong>
                <span>Over twee weken beschikbaar. Prijsindicatie € 1.650 incl. btw.</span>
              </div>
            </div>
          </Parallax>
        </div>
      </section>

      <Ticker items={types.map((t) => { const g = costGuideForType(t); return { label: nice(t), href: g ? `/kosten/${g.slug}` : `/klus-plaatsen?soort=${encodeURIComponent(t)}` }; })} />

      <section className="m-wrap m-trust-wrap">
        <ul className="c-trust">
          <li><Icon name="shield" size={20} />Gecontroleerd op KvK en verzekering</li>
          <li><Icon name="user" size={20} />Alleen de schilders die jij kiest krijgen je gegevens</li>
          <li><Icon name="chat" size={20} />Vergelijk berichten en prijsindicaties</li>
          <li><Icon name="pin" size={20} />Schilders in heel Nederland</li>
        </ul>
      </section>

      <section className="m-wrap m-section" id="hoe-werkt-het">
        <div className="m-panel">
          <div className="m-panel-head">
            <h2 className="m-display m-display-md">Zo werkt het</h2>
            <p>Drie stappen, en jij houdt de regie. Kiezen is gratis en verplicht je tot niets.</p>
          </div>
          <ol className="m-steps">
            <li><span className="m-num" aria-hidden="true">1</span><h3>Beschrijf je klus</h3><p>Soort werk, maten en eventueel foto’s. Je naam en nummer blijven afgeschermd.</p></li>
            <li><span className="m-num" aria-hidden="true">2</span><h3>Vergelijk de reacties</h3><p>Schilders uit de buurt sturen een bericht en een prijsindicatie, rustig naast elkaar.</p></li>
            <li><span className="m-num" aria-hidden="true">3</span><h3>Kies tot 3 schilders</h3><p>Alleen zij krijgen je gegevens. Ze bevestigen binnen 48 uur en nemen contact op.</p></li>
          </ol>
          <BoxLink href="/klus-plaatsen">Plaats je klus gratis</BoxLink>
        </div>
      </section>

      <section className="m-wrap m-section" id="klussen">
        <div className="m-head">
          <h2 className="m-display m-display-md">Wat wil je laten schilderen?</h2>
          <Link href="/kosten" className="link-arrow">Alle prijzen</Link>
        </div>
        <ul className="m-jobs">
          {types.map((t) => {
            const guide = costGuideForType(t);
            return (
              <li key={t}>
                <Link href={guide ? `/kosten/${guide.slug}` : `/klus-plaatsen?soort=${encodeURIComponent(t)}`} className="m-job notch">
                  <Photo name={slugFor(t)} alt={nice(t)} className="m-job-photo" />
                  <span className="notch-corner m-job-price">{priceRange(t)}<small> per m²</small></span>
                  <span className="m-job-name">{nice(t)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="c-small">Indicaties per m², inclusief materiaal en btw. De echte prijs hoor je van de schilder.</p>
      </section>

      <section className="m-wrap m-section" id="zakelijk">
        <div className="m-split">
          <div className="notch">
            <Photo name="zakelijk" alt="Bedrijfspand dat geschilderd wordt" className="m-split-photo" />
            <span className="notch-corner m-split-tag"><span className="tape tape-soft">Zakelijk</span></span>
          </div>
          <div className="m-split-copy">
            <h2 className="m-display m-display-md">Bedrijfspand, VvE of complex?</h2>
            <p>Plaats een zakelijke opdracht en ontvang reacties van schildersbedrijven die gewend zijn aan grotere projecten en meerjarig onderhoud.</p>
            <BoxLink href={`/klus-plaatsen?soort=${encodeURIComponent('Zakelijk / bedrijfspand')}`}>Zakelijke klus plaatsen</BoxLink>
          </div>
        </div>
      </section>

      <section className="m-wrap m-section">
        <div className="c-map">
          <div className="c-map-copy">
            <h2 className="m-display m-display-md">Schilder in de buurt</h2>
            <p>Van Groningen tot Maastricht: plaats je klus en schilders uit jouw regio reageren. Kies je stad op de kaart of je provincie hieronder.</p>
            <ul className="c-map-places">
              {PROVINCES.map((p) => <li key={p.slug}><Link href={`/schilders/${p.slug}`}>{p.name}</Link></li>)}
            </ul>
            <Link href="/schilders" className="link-arrow">Alle plaatsen</Link>
          </div>
          <div className="notch m-map-wrap"><div className="m-map-panel"><NlMap /></div><span className="notch-corner m-split-tag"><span className="tape tape-soft">In heel Nederland</span></span></div>
        </div>
      </section>

      <section className="m-painter" id="voor-schilders">
        <div className="m-wrap m-painter-grid">
          <div>
            <span className="tape">Voor schilders</span>
            <h2 className="m-display">Gratis reageren. Betalen als je gekozen wordt.</h2>
          </div>
          <div className="m-painter-side">
            <p>Kiest een klant jou, dan betaal je {leadPriceText()}. Geen abonnement, geen credits. Nooit meer dan 3 schilders per klus.</p>
            <BoxLink href="/registreren?rol=schilder" tone="light">Aanmelden als schilder</BoxLink>
            <Link href="/voor-schilders" className="link-light">Zo werkt het voor schilders</Link>
          </div>
        </div>
      </section>

      <div className="mobile-cta">
        <Link href="/klus-plaatsen" className="btn btn-lg btn-block">Plaats je klus</Link>
      </div>
    </>
  );
}
