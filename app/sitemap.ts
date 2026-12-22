import type { MetadataRoute } from 'next';
import { JOB_SLUGS, allPlaces, INDEXED_COMBO_CITIES } from '@/lib/places';
import { COST_GUIDES } from '@/lib/costGuides';
import { ARTICLES } from '@/lib/articles';
import { SITE_BASE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'monthly') => ({ url: `${SITE_BASE}${path}`, lastModified: now, changeFrequency, priority });
  const out: MetadataRoute.Sitemap = [
    entry('', 1, 'weekly'),
    entry('/klus-plaatsen', 0.9, 'weekly'),
    entry('/kosten', 0.9),
    ...COST_GUIDES.map((g) => entry(`/kosten/${g.slug}`, 0.8)),
    entry('/tips', 0.6),
    ...ARTICLES.map((a) => entry(`/tips/${a.slug}`, 0.6)),
    entry('/voor-schilders', 0.8),
    entry('/schilders', 0.7, 'weekly'),
    entry('/veelgestelde-vragen', 0.6),
    entry('/contact', 0.4),
    entry('/voorwaarden', 0.2),
    entry('/privacy', 0.2),
  ];
  for (const place of allPlaces()) {
    out.push(entry(`/schilders/${place.slug}`, place.isProvince ? 0.6 : 0.7));
    if (INDEXED_COMBO_CITIES.has(place.slug)) for (const slug of Object.keys(JOB_SLUGS)) out.push(entry(`/schilders/${place.slug}/${slug}`, 0.5));
  }
  return out;
}
