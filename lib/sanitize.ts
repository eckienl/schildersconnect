/**
 * Before a match, painter and customer may not exchange contact details,
 * otherwise the match fee is skipped. Strip e-mail, phone numbers and links.
 */
export { maskContact as stripContact } from './contactGuard';

export function shortPostcode(pc: string) {
  return (pc || '').replace(/\s/g, '').slice(0, 4);
}

export function clean(v: FormDataEntryValue | null, max = 2000) {
  return String(v ?? '').trim().slice(0, max);
}

/** "ZEIST" or "zeist" → "Zeist", "'S-HERTOGENBOSCH" → "'s-Hertogenbosch". */
export function placeName(city: string | null | undefined) {
  const s = (city || '').trim().toLowerCase();
  return s.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/^'S-/i, "'s-");
}
