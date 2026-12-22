import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findPlace } from '@/lib/places';
import { SITE_BASE } from '@/lib/site';
import { JsonLd, breadcrumbs } from '@/app/components/JsonLd';
import { HowItWorks, JobLinks, NearbyLinks, PlaceHero, PriceList } from '../PlaceContent';

export async function generateMetadata({ params }: { params: Promise<{ plaats: string }> }): Promise<Metadata> {
  const p = findPlace((await params).plaats);
  if (!p) return {};
  return {
    alternates: { canonical: `/schilders/${p.slug}` },
    title: `Schilder in ${p.name} – gratis reacties van gescreende schilders | SchildersConnect`,
    description: `Op zoek naar een schilder in ${p.name}? Plaats gratis je opdracht en ontvang reacties van gescreende schilders uit ${p.isProvince ? 'jouw provincie' : `${p.name} en omgeving`}. Je kiest zelf wie je gegevens krijgt.`,
  };
}

export default async function Page({ params }: { params: Promise<{ plaats: string }> }) {
  const p = findPlace((await params).plaats);
  if (!p) notFound();
  const where = p.isProvince ? `de provincie ${p.name}` : p.name;
  return (
    <>
      <JsonLd data={breadcrumbs(SITE_BASE, [['Home', '/'], ['Schilders', '/schilders'], [p.name, `/schilders/${p.slug}`]])} />
      <PlaceHero
        photo={{ name: 'hero', alt: `Schilder aan het werk in ${p.name}` }}
        title={<>Schilder in {p.name}</>}
        intro={`Een betrouwbare schilder vinden in ${where}? Plaats gratis je opdracht met maten en foto's. Gescreende schilders uit de buurt reageren, en jij kiest zelf met wie je in contact komt.`}
        cta={`/klus-plaatsen${p.isProvince ? '' : `?plaats=${encodeURIComponent(p.name)}`}`}
      />
      <section className="h-section">
        <div className="container">
          <h2 className="h-h2">Zo werkt het</h2>
          <HowItWorks />
        </div>
      </section>
      <section className="h-section h-soft">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Wat kost een schilder in {p.name}?</h2>
            <p className="h-muted">Indicatie per m², inclusief materiaal en btw. De echte prijs hangt af van de ondergrond, de staat van het huidige werk en de bereikbaarheid. Schilders geven in hun reactie een prijsindicatie.</p>
          </div>
          <PriceList place={p} />
        </div>
      </section>
      <section className="h-section">
        <div className="container">
          <h2 className="h-h2">Soorten schilderwerk in {p.name}</h2>
          <JobLinks place={p} />
          <h2 className="h-h2" style={{ marginTop: 40 }}>{p.isProvince ? `Plaatsen in ${p.name}` : `In de buurt van ${p.name}`}</h2>
          <NearbyLinks place={p} />
        </div>
      </section>
    </>
  );
}
