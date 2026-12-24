import Link from 'next/link';
import type { Metadata } from 'next';
import { ARTICLES } from '@/lib/articles';
import { Icon } from '../components/Icon';

export const metadata: Metadata = {
  title: 'Tips voor je schilderklus – SchildersConnect',
  description: 'Praktische tips: een goede schilder kiezen, offertes vergelijken en buitenschilderwerk op tijd plannen.',
  alternates: { canonical: '/tips' },
};

export default function Page() {
  return (
    <>
      <section className="h-hero">
        <div className="container h-hero-grid h-hero-single">
          <nav className="h-crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><span>Tips</span></nav>
          <h1 className="h-title">Tips voor je schilderklus</h1>
          <p className="h-lead">Wat je wilt weten voordat je een schilder inhuurt.</p>
        </div>
      </section>
      <section className="h-section">
        <div className="container">
          <ul className="h-guides">
            {ARTICLES.map((a) => (
              <li key={a.slug}>
                <Link href={`/tips/${a.slug}`}>
                  <span className="h-guide-text"><strong>{a.title}</strong><span>{a.metaDescription}</span></span>
                  <Icon name="arrow" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
