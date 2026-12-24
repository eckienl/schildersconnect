import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COST_GUIDES, findCostGuide, range, rangeText } from '@/lib/costGuides';
import { euro } from '@/lib/budget';
import { JOB_SLUGS, slugify } from '@/lib/places';
import { SITE_BASE } from '@/lib/site';
import { Icon } from '@/app/components/Icon';
import { Photo } from '@/app/components/Photo';
import { JsonLd, breadcrumbs, faqPage } from '@/app/components/JsonLd';
import { HowItWorks } from '@/app/schilders/PlaceContent';

const CITIES = ['Amsterdam', 'Rotterdam', 'Den Haag', 'Utrecht', 'Eindhoven', 'Groningen', 'Tilburg', 'Breda', 'Nijmegen', 'Arnhem', 'Zwolle', 'Haarlem'];

export function generateStaticParams() {
  return COST_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = findCostGuide((await params).slug);
  if (!g) return {};
  return { title: g.metaTitle, description: g.metaDescription, alternates: { canonical: `/kosten/${g.slug}` }, openGraph: { title: g.metaTitle, description: g.metaDescription, url: `/kosten/${g.slug}`, images: ['/opengraph-image'] } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = findCostGuide((await params).slug);
  if (!g) notFound();
  const [lo, hi] = range(g.type);
  const cta = `/klus-plaatsen?soort=${encodeURIComponent(g.type)}`;
  const placeSlug = Object.entries(JOB_SLUGS).find(([, v]) => v === g.type)?.[0];
  const others = COST_GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <>
      <JsonLd data={[
        breadcrumbs(SITE_BASE, [['Home', '/'], ['Kosten', '/kosten'], [g.type, `/kosten/${g.slug}`]]),
        faqPage(g.faq),
        {
          '@context': 'https://schema.org', '@type': 'Service', serviceType: g.type, areaServed: { '@type': 'Country', name: 'Nederland' },
          provider: { '@type': 'Organization', name: 'SchildersConnect', url: SITE_BASE },
          offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: lo, highPrice: hi, unitText: 'per m²' },
        },
      ]} />
      <section className="h-hero">
        <div className="container h-hero-grid h-hero-with-photo">
          <div className="h-hero-text">
          <nav className="h-crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><Link href="/kosten">Kosten</Link><span>/</span><span>{g.type.replace(' / ', ' & ')}</span></nav>
          <h1 className="h-title">{g.title}</h1>
          <p className="h-lead">{g.intro}</p>
          <div className="h-answer">
            <span>Gemiddelde prijs</span>
            <strong>{euro(lo)} tot {euro(hi)} <small>per m²</small></strong>
            <span>inclusief materiaal en btw</span>
          </div>
          <Link href={cta} className="btn btn-lg h-cta">Vraag prijzen aan voor jouw klus</Link>
          </div>
          <Photo name={g.slug} alt={g.type.replace(' / ', ' en ')} className="h-hero-pic" priority />
        </div>
      </section>

      <section className="h-section">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Rekenvoorbeelden</h2>
            <p className="h-muted">Zo ongeveer kom je uit, bij gemiddelde omstandigheden.</p>
          </div>
          <ul className="h-prices">
            {g.examples.map(([label, m2]) => (
              <li key={label}><div className="h-price-row"><span>{label}</span><strong>{rangeText(g.type, m2)}</strong></div></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h-section h-soft">
        <div className="container">
          <h2 className="h-h2">Waar hangt de prijs van af?</h2>
          <dl className="h-factors">
            {g.factors.map(([t, d]) => (<div key={t}><dt>{t}</dt><dd>{d}</dd></div>))}
          </dl>
        </div>
      </section>

      <section className="h-section">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Tips om te besparen</h2>
          </div>
          <ul className="h-tips">
            {g.tips.map((t) => <li key={t}><Icon name="check" size={18} />{t}</li>)}
          </ul>
        </div>
      </section>

      <section className="h-section h-soft">
        <div className="container">
          <h2 className="h-h2">Veelgestelde vragen</h2>
          <div className="faq">{g.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="h-section">
        <div className="container">
          <h2 className="h-h2">Zo vind je een schilder via SchildersConnect</h2>
          <HowItWorks />
          <Link href={cta} className="btn btn-lg">Plaats je klus</Link>
          {placeSlug && (
            <>
              <h2 className="h-h2" style={{ marginTop: 48 }}>{g.type.replace(' / ', ' & ')} in jouw plaats</h2>
              <ul className="h-cities">
                {CITIES.map((c) => <li key={c}><Link href={`/schilders/${slugify(c)}/${placeSlug}`}>{c}</Link></li>)}
              </ul>
            </>
          )}
          <h2 className="h-h2" style={{ marginTop: 48 }}>Andere prijzen</h2>
          <ul className="h-cities">
            {others.map((o) => <li key={o.slug}><Link href={`/kosten/${o.slug}`}>{o.type.replace(' / ', ' & ')}</Link></li>)}
          </ul>
        </div>
      </section>
      <div className="mobile-cta"><Link href={cta} className="btn btn-lg btn-block">Plaats je klus</Link></div>
    </>
  );
}
