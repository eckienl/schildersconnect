import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JOB_SLUGS, findPlace, INDEXED_COMBO_CITIES } from '@/lib/places';
import { RATE_PER_M2, euro } from '@/lib/budget';
import { HowItWorks, JobLinks, NearbyLinks, PlaceHero, priceRange } from '../../PlaceContent';
import { Icon } from '@/app/components/Icon';
import Link from 'next/link';
import { costGuideForType } from '@/lib/costGuides';
import { SITE_BASE } from '@/lib/site';
import { JsonLd, breadcrumbs } from '@/app/components/JsonLd';

const EXAMPLE_M2: Record<string, number> = {
  'Muren en plafonds': 60, 'Latex spuitwerk': 80, 'Kozijnen en deuren': 30, 'Buitengevel / houtwerk': 45,
  'Trap en trapgat': 25, 'Behang en glasvlies': 40, 'Compleet huis': 200, 'Zakelijk / bedrijfspand': 300,
};

export async function generateMetadata({ params }: { params: Promise<{ plaats: string; klus: string }> }): Promise<Metadata> {
  const { plaats, klus } = await params;
  const p = findPlace(plaats);
  const type = JOB_SLUGS[klus];
  if (!p || !type) return {};
  return {
    alternates: { canonical: `/schilders/${p.slug}/${klus}` },
    robots: INDEXED_COMBO_CITIES.has(p.slug) ? undefined : { index: false, follow: true },
    title: `${type} in ${p.name} – vergelijk schilders | SchildersConnect`,
    description: `${type} laten doen in ${p.name}? Indicatie ${priceRange(type)} per m². Plaats gratis je opdracht en ontvang reacties van gescreende schilders.`,
  };
}

export default async function Page({ params }: { params: Promise<{ plaats: string; klus: string }> }) {
  const { plaats, klus } = await params;
  const p = findPlace(plaats);
  const type = JOB_SLUGS[klus];
  if (!p || !type) notFound();
  const m2 = EXAMPLE_M2[type] ?? 50;
  const rate = RATE_PER_M2[type] ?? 20;
  return (
    <>
      <JsonLd data={breadcrumbs(SITE_BASE, [['Home', '/'], ['Schilders', '/schilders'], [p.name, `/schilders/${p.slug}`], [type, `/schilders/${p.slug}/${klus}`]])} />
      <PlaceHero
        title={<>{type} in {p.name}</>}
        crumb={{ href: `/schilders/${p.slug}`, label: p.name }}
        photo={{ name: klus, alt: `${type} laten schilderen in ${p.name}` }}
        intro={`${type} laten doen in ${p.isProvince ? 'de provincie ' + p.name : p.name}? Beschrijf je opdracht in een paar stappen en ontvang reacties van gescreende schilders uit de buurt. Gratis en vrijblijvend.`}
        cta={`/klus-plaatsen?soort=${encodeURIComponent(type)}${p.isProvince ? '' : `&plaats=${encodeURIComponent(p.name)}`}`}
      />
      <section className="h-section">
        <div className="container h-two">
          <div>
            <h2 className="h-h2">Wat kost {type.toLowerCase()} in {p.name}?</h2>
            <p>Reken op ongeveer <strong>{priceRange(type)} per m²</strong>, inclusief materiaal en btw.</p>
            <p className="h-muted">Voorbeeld: {m2} m² kost dan rond de {euro(Math.round(m2 * rate * 0.85))} tot {euro(Math.round(m2 * rate * 1.15))}. Slecht schilderwerk, houtrot of een steiger maken het duurder.</p>
            {costGuideForType(type) && <Link href={`/kosten/${costGuideForType(type)!.slug}`} className="link-arrow">Complete prijsgids {type.toLowerCase()}</Link>}
          </div>
          <div className="h-note">
            <h3><Icon name="shield" size={20} />Veilig en vrijblijvend</h3>
            <p>Alle schilders zijn gecontroleerd op KvK-inschrijving en verzekering. Opdrachtgevers betalen niets, en alleen de schilders die jij kiest krijgen je contactgegevens.</p>
          </div>
        </div>
      </section>
      <section className="h-section h-soft">
        <div className="container">
          <h2 className="h-h2">Zo werkt het</h2>
          <HowItWorks />
        </div>
      </section>
      <section className="h-section">
        <div className="container">
          <h2 className="h-h2">Ander schilderwerk in {p.name}</h2>
          <JobLinks place={p} except={type} />
          <h2 className="h-h2" style={{ marginTop: 40 }}>In de buurt</h2>
          <NearbyLinks place={p} />
        </div>
      </section>
    </>
  );
}
