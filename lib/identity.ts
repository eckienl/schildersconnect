/**
 * Before a customer has chosen a painter and the painter has paid, the customer must not be able to find
 * the painter outside the platform. So the painter is shown as "Schilder A uit Zeist", and his company name,
 * own name and website are taken out of anything he wrote. Pure functions, used by pages and actions.
 */
import { normalizeForContact } from './contactGuard';
import { placeName } from './sanitize';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GENERIC = new Set(['schilder', 'schilders', 'schilderwerk', 'schilderwerken', 'schildersbedrijf', 'schildersbedrijven', 'schilderbedrijf', 'onderhoud', 'onderhoudsbedrijf', 'afwerking', 'interieur', 'exterieur', 'totaal', 'service', 'services', 'bouw', 'groep', 'holland', 'nederland', 'van', 'der', 'den', 'het', 'een', 'and', 'the', 'b.v.', 'bv', 'vof', 'v.o.f.', 'en', 'de', 'zn', 'zonen', 'media', 'design', 'projecten', 'company']);

/** "Schilder A uit Zeist": the letter follows the order in which painters reacted on this job. */
export function anonName(index: number, city?: string | null) {
  const letter = LETTERS[index % LETTERS.length] + (index >= LETTERS.length ? String(Math.floor(index / LETTERS.length) + 1) : '');
  return `Schilder ${letter}${city ? ` uit ${placeName(city)}` : ''}`;
}

type Who = { company_name?: string | null; full_name?: string | null; website?: string | null };

/** The words that would let someone find this painter: company name, its distinctive words, own name, website. */
function tokens(who: Who): string[] {
  const out = new Set<string>();
  const add = (s?: string | null) => { const t = normalizeForContact(s ?? '').trim(); if (t.length >= 3) out.add(t); };
  add(who.company_name);
  add(who.full_name);
  for (const part of `${who.company_name ?? ''} ${who.full_name ?? ''}`.split(/[\s,&+./-]+/)) {
    const w = normalizeForContact(part).trim();
    if (w.length >= 4 && !GENERIC.has(w)) out.add(w);
  }
  const host = (who.website ?? '').replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/.]/)[0];
  add(host);
  return Array.from(out).sort((a, b) => b.length - a.length);
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True when the text names the painter (company, own name or website), also when disguised. */
export function namesPainter(text: string, who: Who) {
  const norm = normalizeForContact(text);
  return tokens(who).some((t) => new RegExp(`(^|[^a-z0-9])${esc(t)}($|[^a-z0-9])`).test(norm));
}

/** Replace the painter's names in text that the customer sees before the choice. */
export function hideIdentity(text: string, who: Who) {
  let out = text ?? '';
  for (const t of tokens(who)) {
    const loose = t.split('').map(esc).join('[\\s.\\-_]*');
    out = out.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${loose}(?=$|[^\\p{L}\\p{N}])`, 'giu'), '$1[naam verborgen]');
  }
  return out;
}
