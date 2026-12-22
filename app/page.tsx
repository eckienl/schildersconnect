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

      <section className="c-wrap">
        <div className="c-hero">
          <span className="tape c-hero-tape">Kosteloos voor opdrachtgevers</span>
          <div className="c-hero-copy">
            <h1 className="c-title">Strak geschilderd, zonder zoekwerk.</h1>
            <p className="c-lead">Gescreende schilders uit de buurt reageren, en jij kiest wie je spreekt.</p>
            <HeroSearch />
            <div className="c-popular">
              <span>Populair</span>
              <div className="c-popular-list">
                {POPULAR.map((t) => (
                  <Link key={t} href={`/klus-plaatsen?soort=${encodeURIComponent(t)}`} className="c-popular-link">{nice(t)}</Link>
                ))}
              </div>
            </div>
          </div>
          <div className="c-hero-visual">
            <Parallax strength={8}>
              <Photo name="hero" alt="Schilder aan het werk aan een gevel" className="c-hero-photo" priority />
            </Parallax>
            <div className="c-note" aria-label="Voorbeeld van een reactie">
              <span className="c-note-tag">Voorbeeld van een reactie</span>
              <strong>Van Dijk Schilderwerken</strong>
              <span>Over twee weken beschikbaar, drie dagen werk. Prijsindicatie € 1.650 incl. btw.</span>
            </div>
          </div>
        </div>
        <ul className="c-trust">
          <li><Icon name="shield" size={20} />Gecontroleerd op KvK en verzekering</li>
          <li><Icon name="user" size={20} />Alleen jouw gekozen schilder krijgt je gegevens</li>
          <li><Icon name="chat" size={20} />Vergelijk berichten en prijsindicaties</li>
          <li><Icon name="pin" size={20} />Schilders in heel Nederland</li>
        </ul>
      </section>

      <section className="c-wrap c-section" id="klussen">
        <div className="c-head">
          <h2 className="c-h2">Populaire klussen</h2>
          <Link href="/kosten" className="link-arrow">Alle prijzen</Link>
        </div>
        <ul className="c-jobs">
          {types.map((t) => {
            const guide = costGuideForType(t);
            return (
              <li key={t}>
                <Link href={guide ? `/kosten/${guide.slug}` : `/klus-plaatsen?soort=${encodeURIComponent(t)}`} className="c-job">
                  <Photo name={slugFor(t)} alt={nice(t)} className="c-job-photo" />
                  <span className="c-job-text">
                    <strong>{nice(t)}</strong>
                    <span>{priceRange(t)} per m²</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="c-small">Indicaties per m², inclusief materiaal en btw. De echte prijs hoor je van de schilder.</p>
      </section>

      <section className="c-wrap c-section" id="hoe-werkt-het">
        <h2 className="c-h2">Zo werkt het</h2>
        <ol className="c-steps">
          <li>
            <span className="tape tape-soft">Stap 1</span>
            <h3>Beschrijf je klus</h3>
            <p>Soort werk, maten en eventueel foto’s. Je naam en nummer blijven afgeschermd.</p>
          </li>
          <li>
            <span className="tape tape-soft tape-right">Stap 2</span>
            <h3>Vergelijk de reacties</h3>
            <p>Schilders uit de buurt sturen een bericht en een prijsindicatie, rustig naast elkaar.</p>
          </li>
          <li>
            <span className="tape tape-soft">Stap 3</span>
            <h3>Kies je schilder</h3>
            <p>Alleen hij krijgt je gegevens. Hij bevestigt binnen 48 uur en neemt contact op.</p>
          </li>
        </ol>
      </section>

      <section className="c-wrap c-section" id="zakelijk">
        <div className="c-split">
          <Photo name="zakelijk" alt="Bedrijfspand dat geschilderd wordt" className="c-split-photo" />
          <div className="c-split-copy">
            <h2 className="c-h2">Bedrijfspand, VvE of complex?</h2>
            <p>Plaats een zakelijke opdracht en ontvang reacties van schildersbedrijven die gewend zijn aan grotere projecten en meerjarig onderhoud.</p>
            <Link href={`/klus-plaatsen?soort=${encodeURIComponent('Zakelijk / bedrijfspand')}`} className="btn btn-lg">Zakelijke klus plaatsen</Link>
          </div>
        </div>
      </section>

      <section className="c-wrap c-section">
        <div className="c-map">
          <div className="c-map-copy">
            <h2 className="c-h2">Schilder in de buurt</h2>
            <p>Van Groningen tot Maastricht: plaats je klus en schilders uit jouw regio reageren. Kies je stad op de kaart of je provincie hieronder.</p>
            <ul className="c-map-places">
              {PROVINCES.map((p) => <li key={p.slug}><Link href={`/schilders/${p.slug}`}>{p.name}</Link></li>)}
            </ul>
            <Link href="/schilders" className="link-arrow">Alle plaatsen</Link>
          </div>
          <NlMap />
        </div>
      </section>

      <section className="c-wrap c-section" id="voor-schilders">
        <div className="c-painter">
          <span className="tape c-painter-tape">Voor schilders</span>
          <div className="c-painter-copy">
            <h2 className="c-h2">Gratis reageren, betalen per gekozen lead.</h2>
            <p>Kiest een klant jou, dan betaal je {leadPriceText()}. Je deelt de klant met niemand tegelijk.</p>
            <div className="c-actions">
              <Link href="/registreren?rol=schilder" className="btn btn-light btn-lg">Aanmelden als schilder</Link>
              <Link href="/voor-schilders" className="link-light">Zo werkt het</Link>
            </div>
          </div>
          <Photo name="schilder" alt="Schilder met een verfroller" className="c-painter-photo" />
        </div>
      </section>

      <div className="mobile-cta">
        <Link href="/klus-plaatsen" className="btn btn-lg btn-block">Plaats je klus</Link>
      </div>
    </>
  );
}
