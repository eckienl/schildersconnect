import { COST_GUIDES, rangeText } from '@/lib/costGuides';
import { ARTICLES } from '@/lib/articles';
import { LEAD_PRICE_CENTS, eur, exVat } from '@/lib/config';
import { SITE_BASE } from '@/lib/site';

/** A short, plain summary of the site for AI assistants (llms.txt convention). */
export function GET() {
  const body = `# SchildersConnect

> Nederlands platform voor schilderwerk. Particulieren, bedrijven en VvE's plaatsen gratis een schilderklus. Gescreende schilders (gecontroleerd op KvK en verzekering) uit de buurt reageren met een bericht en een prijsindicatie. De opdrachtgever kiest één schilder tegelijk; alleen die krijgt de contactgegevens. Klikt het niet, dan kan de klant nog één andere schilder kiezen. Schilders betalen ${eur(exVat(LEAD_PRICE_CENTS))} excl. btw per lead, alleen als een klant hen kiest. Actief in heel Nederland.

## Voor opdrachtgevers
- [Klus plaatsen](${SITE_BASE}/klus-plaatsen): gratis en vrijblijvend, in een paar stappen.
- [Hoe het werkt](${SITE_BASE}/#hoe-werkt-het)
- [Veelgestelde vragen](${SITE_BASE}/veelgestelde-vragen)
- [Schilders per plaats](${SITE_BASE}/schilders)

## Wat kost een schilder? (indicatie per m², incl. materiaal en btw)
${COST_GUIDES.map((g) => `- [${g.type}](${SITE_BASE}/kosten/${g.slug}): ${rangeText(g.type)} per m²`).join('\n')}

## Tips
${ARTICLES.map((a) => `- [${a.title}](${SITE_BASE}/tips/${a.slug})`).join('\n')}

## Voor schilders
- [Voor schilders](${SITE_BASE}/voor-schilders): reageren is gratis, ${eur(exVat(LEAD_PRICE_CENTS))} excl. btw per lead, geen abonnement.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
