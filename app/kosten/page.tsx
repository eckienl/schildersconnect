import Link from 'next/link';
import type { Metadata } from 'next';
import { COST_GUIDES, rangeText } from '@/lib/costGuides';
import { TYPE_ICON } from '@/lib/jobIcons';
import { SITE_BASE } from '@/lib/site';
import { Icon } from '../components/Icon';
import { JsonLd, breadcrumbs } from '../components/JsonLd';

export const metadata: Metadata = {
  title: 'Wat kost een schilder? Prijzen per m² voor elk soort schilderwerk (2027)',
  description: 'Overzicht van schilderprijzen per m²: muren en plafonds, latex spuiten, kozijnen, buitenschilderwerk, trap, glasvlies, heel huis en bedrijfspand. Inclusief rekenvoorbeelden.',
  alternates: { canonical: '/kosten' },
};

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbs(SITE_BASE, [['Home', '/'], ['Kosten', '/kosten']])} />
      <section className="h-hero">
        <div className="container h-hero-grid h-hero-single">
          <nav className="h-crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><span>Kosten</span></nav>
          <h1 className="h-title">Wat kost een schilder?</h1>
          <p className="h-lead">Prijzen per m² voor elk soort schilderwerk, inclusief materiaal en btw. Klik door voor rekenvoorbeelden, waar de prijs van afhangt en tips om te besparen.</p>
        </div>
      </section>
      <section className="h-section">
        <div className="container">
          <ul className="h-guides">
            {COST_GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/kosten/${g.slug}`}>
                  <span className="h-guide-icon"><Icon name={TYPE_ICON[g.type] ?? 'roller'} size={24} /></span>
                  <span className="h-guide-text">
                    <strong>{g.type.replace(' / ', ' & ')}</strong>
                    <span>{rangeText(g.type)} per m²</span>
                  </span>
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
          <p className="h-muted" style={{ marginTop: 24 }}>
            Dit zijn indicaties. De echte prijs hangt af van de staat van het werk, de bereikbaarheid en de verf. Wil je weten wat jouw klus kost?{' '}
            <Link href="/klus-plaatsen">Plaats je klus</Link> en vergelijk de prijsindicaties van schilders uit de buurt.
          </p>
        </div>
      </section>
      <div className="mobile-cta"><Link href="/klus-plaatsen" className="btn btn-lg btn-block">Plaats je klus</Link></div>
    </>
  );
}
