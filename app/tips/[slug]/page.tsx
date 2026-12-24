import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICLES, findArticle } from '@/lib/articles';
import { COST_GUIDES } from '@/lib/costGuides';
import { SITE_BASE } from '@/lib/site';
import { JsonLd, breadcrumbs } from '@/app/components/JsonLd';

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = findArticle((await params).slug);
  if (!a) return {};
  return { title: a.metaTitle, description: a.metaDescription, alternates: { canonical: `/tips/${a.slug}` }, openGraph: { type: 'article', title: a.metaTitle, description: a.metaDescription, url: `/tips/${a.slug}`, images: ['/opengraph-image'] } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = findArticle((await params).slug);
  if (!a) notFound();
  const others = ARTICLES.filter((x) => x.slug !== a.slug);
  return (
    <>
      <JsonLd data={[
        breadcrumbs(SITE_BASE, [['Home', '/'], ['Tips', '/tips'], [a.title, `/tips/${a.slug}`]]),
        { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.metaDescription, inLanguage: 'nl-NL', mainEntityOfPage: `${SITE_BASE}/tips/${a.slug}`, publisher: { '@type': 'Organization', name: 'SchildersConnect', url: SITE_BASE } },
      ]} />
      <article className="h-section h-article">
        <div className="container">
          <nav className="h-crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span>/</span><Link href="/tips">Tips</Link></nav>
          <h1 className="h-title">{a.title}</h1>
          <p className="h-lead">{a.intro}</p>
          {a.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p.map((t) => <p key={t}>{t}</p>)}
              {s.list && <ul>{s.list.map((li) => <li key={li}>{li}</li>)}</ul>}
            </section>
          ))}
          <div className="h-article-cta">
            <p><strong>Klaar om te beginnen?</strong> Plaats je klus en ontvang reacties van gescreende schilders uit de buurt.</p>
            <Link href="/klus-plaatsen" className="btn btn-lg">Plaats je klus</Link>
          </div>
          <h2>Lees ook</h2>
          <ul className="h-cities">
            {others.map((o) => <li key={o.slug}><Link href={`/tips/${o.slug}`}>{o.title}</Link></li>)}
            <li><Link href="/kosten">Wat kost een schilder?</Link></li>
            {COST_GUIDES.slice(0, 3).map((g) => <li key={g.slug}><Link href={`/kosten/${g.slug}`}>Kosten {g.type.toLowerCase()}</Link></li>)}
          </ul>
        </div>
      </article>
    </>
  );
}
