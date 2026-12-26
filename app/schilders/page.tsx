import Link from 'next/link';
import { PROVINCES, slugify } from '@/lib/places';
import { PlaceHero } from './PlaceContent';

export const metadata = {
  alternates: { canonical: '/schilders' },
  title: 'Een schilder zoeken per plaats | SchildersConnect',
  description: 'Zoek een schilder in jouw plaats. Plaats gratis je schilderopdracht en laat schilders reageren.',
};

export default function Page() {
  return (
    <>
      <PlaceHero
        title="Zoek een schilder per plaats"
        intro="Kies je provincie of plaats, of plaats direct je klus. Schilders kunnen reageren, en jij kiest zelf met wie je verder gaat."
        cta="/klus-plaatsen"
      />
      <section className="h-section">
        <div className="container h-provinces">
          {PROVINCES.map((p) => (
            <div key={p.slug} className="h-province">
              <h2><Link href={`/schilders/${p.slug}`}>{p.name}</Link></h2>
              <ul className="h-cities h-cities-tight">
                {p.cities.map((c) => <li key={c}><Link href={`/schilders/${slugify(c)}`}>{c}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
