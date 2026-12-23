import Link from 'next/link';
import { JOB_SLUGS, slugify, type Place } from '@/lib/places';
import { RATE_PER_M2, euro } from '@/lib/budget';
import { JOB_TYPES } from '@/lib/config';
import { TYPE_ICON } from '@/lib/jobIcons';
import { Icon } from '@/app/components/Icon';
import { Photo } from '@/app/components/Photo';

export function priceRange(jobType: string) {
  const r = RATE_PER_M2[jobType] ?? 20;
  return `${euro(Math.round(r * 0.85))} tot ${euro(Math.round(r * 1.15))}`;
}

export function PlaceHero({ title, intro, cta, crumb, photo }: { title: React.ReactNode; intro: string; cta: string; crumb?: { href: string; label: string }; photo?: { name: string; alt: string } }) {
  return (
    <section className="h-hero">
      <div className={`container h-hero-grid ${photo ? 'h-hero-with-photo' : 'h-hero-single'}`}>
        <div className="h-hero-text">
        <nav className="h-crumbs" aria-label="Kruimelpad">
          <Link href="/">Home</Link><span>/</span><Link href="/schilders">Schilders</Link>
          {crumb && (<><span>/</span><Link href={crumb.href}>{crumb.label}</Link></>)}
        </nav>
        <h1 className="h-title">{title}</h1>
        <p className="h-lead">{intro}</p>
        <Link href={cta} className="btn btn-lg h-cta">Plaats je klus</Link>
        <ul className="h-trust">
          <li><Icon name="shield" size={18} />Schilders gecontroleerd op KvK en verzekering</li>
          <li><Icon name="user" size={18} />Alleen de schilders die jij kiest krijgen je gegevens</li>
          <li><Icon name="check" size={18} />Kosteloos voor opdrachtgevers</li>
        </ul>
        </div>
        {photo && <Photo name={photo.name} alt={photo.alt} className="h-hero-pic" priority />}
      </div>
      <div className="mobile-cta"><Link href={cta} className="btn btn-lg btn-block">Plaats je klus</Link></div>
    </section>
  );
}

export function HowItWorks() {
  const steps: [string, string][] = [
    ['Beschrijf je klus', 'Vertel in een paar stappen wat er geschilderd moet worden, met maten en foto’s.'],
    ['Vergelijk de reacties', 'Schilders uit de buurt reageren met een bericht en prijsindicatie. Je gegevens blijven afgeschermd.'],
    ['Kies je schilders', 'Alleen de schilders die jij kiest krijgen je contactgegevens.'],
  ];
  return (
    <ol className="c-steps">
      {steps.map(([t, d], i) => (
        <li key={t}>
          <span className={`tape tape-soft${i === 1 ? ' tape-right' : ''}`}>Stap {i + 1}</span>
          <h3>{t}</h3>
          <p>{d}</p>
        </li>
      ))}
    </ol>
  );
}

export function PriceList({ place }: { place?: Place }) {
  return (
    <ul className="h-prices">
      {JOB_TYPES.filter((t) => t !== 'Overig').map((t) => {
        const slug = Object.entries(JOB_SLUGS).find(([, v]) => v === t)?.[0];
        const href = place && slug ? `/schilders/${place.slug}/${slug}` : `/klus-plaatsen?soort=${encodeURIComponent(t)}`;
        return (
          <li key={t}>
            <Link href={href}>
              <span><Icon name={TYPE_ICON[t] ?? 'roller'} size={20} />{t.replace(' / ', ' & ')}</span>
              <strong>{priceRange(t)} <small>per m²</small></strong>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function JobLinks({ place, except }: { place: Place; except?: string }) {
  return (
    <ul className="h-cities">
      {Object.entries(JOB_SLUGS).filter(([, type]) => type !== except).map(([slug, type]) => (
        <li key={slug}><Link href={`/schilders/${place.slug}/${slug}`}>{type.replace(' / ', ' & ')}</Link></li>
      ))}
    </ul>
  );
}

export function NearbyLinks({ place }: { place: Place }) {
  return (
    <ul className="h-cities">
      {!place.isProvince && <li><Link href={`/schilders/${place.provinceSlug}`}>Provincie {place.province}</Link></li>}
      {place.cities.map((c) => <li key={c}><Link href={`/schilders/${slugify(c)}`}>Schilder {c}</Link></li>)}
    </ul>
  );
}
