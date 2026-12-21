import Link from 'next/link';
import { PROVINCES, slugify } from '@/lib/places';
import { PlaceHero } from './PlaceContent';

export const metadata = {
  alternates: { canonical: '/schilders' },
  title: 'Schilders in heel Nederland – SchildersConnect',
  description: 'Vind een gescreende schilder in jouw plaats. Plaats gratis je schilderopdracht en ontvang reacties van schilders uit de buurt.',
};

export default function Page() {
  return (
    <>
      <PlaceHero
        title="Schilders in heel Nederland"
        intro="Kies je provincie of plaats, of plaats direct je klus. Gescreende schilders uit de buurt reageren, en jij kiest zelf met wie je verder gaat."
        cta="/klus-plaatsen"
      />
      <section className="h-section">
        <div className="container h-provinces">
          {PROVINCES.map((p) => (
            <div key={p.slug} className="h-province">
              <h2><Link href={`/schilders/${p.slug}`}>{p.name}</Link></h2>
              <ul className="h-cities h-cities-tight">
                {p.cities.map((c) => <li key={c}><Link href={`/schilders/${slugify(c)}`}>Schilder {c}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
