/**
 * Contact guard. Before a customer has chosen a painter, neither side may share contact details
 * (that would skip the lead fee). This finds phone numbers, e-mail addresses, links and social or
 * chat handles, also when they are disguised: fancy Unicode letters, look-alike characters,
 * digits written out in words, spaces or dots between digits, "apenstaartje" / "(at)" / "punt nl".
 *
 * Pure functions, no I/O: used by the server actions (to block) and by the pages (to mask old text).
 */

export type ContactHit = { kind: 'telefoon' | 'e-mail' | 'link' | 'social' | 'omweg'; match: string };

// Look-alike letters from other scripts mapped to the Latin letter they imitate.
const HOMOGLYPHS: Record<string, string> = {
  а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ј: 'j', ѕ: 's', һ: 'h', ԁ: 'd', ɡ: 'g', ո: 'n', ս: 'u',
  А: 'a', В: 'b', Е: 'e', К: 'k', М: 'm', Н: 'h', О: 'o', Р: 'p', С: 'c', Т: 't', Х: 'x', І: 'i',
  α: 'a', β: 'b', ε: 'e', ι: 'i', κ: 'k', ν: 'v', ο: 'o', ρ: 'p', τ: 't', υ: 'u', χ: 'x', ω: 'w',
  Α: 'a', Β: 'b', Ε: 'e', Ζ: 'z', Η: 'h', Ι: 'i', Κ: 'k', Μ: 'm', Ν: 'n', Ο: 'o', Ρ: 'p', Τ: 't', Υ: 'y', Χ: 'x',
  '＠': '@', '﹫': '@', '⒜': 'a', 'ⓐ': 'a', '．': '.', '。': '.', '·': '.', '•': '.', '∙': '.',
};

const DIGIT_WORDS: Record<string, string> = {
  nul: '0', zero: '0', een: '1', één: '1', eén: '1', one: '1', twee: '2', two: '2', drie: '3', three: '3', vier: '4', four: '4',
  vijf: '5', five: '5', zes: '6', six: '6', zeven: '7', seven: '7', acht: '8', eight: '8', negen: '9', nine: '9',
};

/** Text as a reader would read it: plain lowercase Latin, no hidden characters, words for digits turned into digits. */
export function normalizeForContact(input: string): string {
  let s = (input || '').normalize('NFKC'); // fullwidth, 𝐛𝐨𝐥𝐝, ①, superscripts → plain
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u180E]/g, ''); // zero-width and direction marks
  s = Array.from(s, (ch) => HOMOGLYPHS[ch] ?? ch).join('');
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); // strip accents
  // Circled / parenthesized / keycap digits NFKC may leave behind.
  s = s.replace(/[\u20e3\ufe0f]/g, '');
  // Digits written as words: "nul zes een twee" → "0 6 1 2"
  s = s.replace(/\b(nul|zero|een|één|eén|one|twee|two|drie|three|vier|four|vijf|five|zes|six|zeven|seven|acht|eight|negen|nine)\b/g, (w) => DIGIT_WORDS[w] ?? w);
  // Letters spaced out one by one: "j a n @ g m a i l . c o m" → "jan@gmail.com"
  s = s.replace(/(?:^|(?<=\s))(?:[a-z0-9@._+-]\s+){3,}[a-z0-9@._+-](?=\s|$)/g, (m) => m.replace(/\s+/g, ''));
  // Letters used as digits, only when they sit between digits: 06-1o3 → 06-103
  for (let i = 0; i < 2; i++) s = s.replace(/(\d)[\s.\-_/]*[oO](?=[\s.\-_/]*\d)/g, '$10').replace(/(\d)[\s.\-_/]*[lI|](?=[\s.\-_/]*\d)/g, '$11');
  // Spelled-out e-mail and domain parts
  s = s
    .replace(/\s*(\(|\[|\{|<)\s*(at|@|apenstaartje)\s*(\)|\]|\}|>)\s*/g, '@')
    .replace(/\s+(apenstaartje|at-teken)\s+/g, '@')
    .replace(/\s*(\(|\[|\{|<)\s*(dot|punt)\s*(\)|\]|\}|>)\s*/g, '.')
    .replace(/\s+(dot|punt)\s+(nl|com|be|eu|net|org|info|de)\b/g, '.$2');
  return s;
}

const PHONE_PREFIX = /(?:\+|00)\s*3\s*[12]|\b0\s*[1-9]/;

/** All contact details found, empty when the text is clean. */
export function findContact(input: string): ContactHit[] {
  const s = normalizeForContact(input);
  const hits: ContactHit[] = [];
  const add = (kind: ContactHit['kind'], match: string) => { if (!hits.some((h) => h.kind === kind)) hits.push({ kind, match: match.trim().slice(0, 60) }); };

  // E-mail: name@domain.tld, also with spaces around @ and dots, and "naam@gmail" without a tld.
  const email = s.match(/[a-z0-9._%+-]+\s*@\s*[a-z0-9-]+(?:\s*\.\s*[a-z0-9-]+)+/) || s.match(/[a-z0-9._%+-]{2,}\s*@\s*(gmail|hotmail|outlook|live|icloud|yahoo|ziggo|kpnmail|kpnplanet|xs4all|planet|home|casema|telfort|upcmail|proton|protonmail)\b/);
  if (email) add('e-mail', email[0]);
  else if (/\b(gmail|hotmail|outlook|icloud|yahoo|ziggo|kpnmail|xs4all|protonmail)\b/.test(s)) add('e-mail', 'mailprovider genoemd');

  // Links and domains
  const link = s.match(/\b(?:https?:\/\/|www\s*\.)\S+/) || s.match(/\b[a-z0-9-]{2,}\s*\.\s*(?:nl|com|be|eu|net|org|info|de|shop|online|site|nu|biz)\b(?!\s*[a-z0-9])/) || s.match(/\bwa\.me\b|\bt\.me\b|\bbit\.ly\b|\blinktr\.ee\b/);
  if (link) add('link', link[0]);

  // Phone: digits with any light separators between them. 9+ digits, or a Dutch prefix with 8+ more.
  const runs = s.match(/(?:\+\s*)?\d(?:[\s.\-_/()\\]{0,3}\d){7,}/g) ?? [];
  for (const run of runs) {
    const digits = run.replace(/\D/g, '');
    const dutch = PHONE_PREFIX.test(run) && digits.length >= 10;
    if (digits.length >= 9 && (dutch || digits.length >= 10 || /^0?6/.test(digits))) { add('telefoon', run); break; }
  }

  // Chat apps and social handles
  const social = s.match(/\b(whats\s*app|whatsap+|watsap+|wapp|w\.a\.|app\s+(me|mij|even)|appen|telegram|signal|instagram|insta|facebook|fb|messenger|tiktok|snapchat|linkedin|twitter)\b/) || s.match(/(^|\s)@[a-z0-9._]{3,}/);
  if (social) add('social', social[0]);

  // Asking to go around the platform
  const omweg = s.match(/\b(bel\s+(me|mij|ons|even)|mijn\s+(nummer|telefoonnummer|mobiele nummer|mobiel|mail|e-?mail|mailadres|site|website)|stuur\s+(me|mij)\s+(een\s+)?(mail|bericht|sms)|mail\s+(me|mij)|neem\s+(direct|rechtstreeks)\s+contact|buiten\s+(het\s+)?platform|zonder\s+(het\s+)?platform|zoek\s+(me|mij|ons)\s+op|google\s+(me|mij|ons|op))\b/);
  if (omweg) add('omweg', omweg[0]);

  return hits;
}

export function hasContact(input: string) {
  return findContact(input).length > 0;
}

/** Message shown to the person when their text is refused. */
export function contactRefusal(hits: ContactHit[], who: 'schilder' | 'klant') {
  const kinds = Array.from(new Set(hits.map((h) => ({ telefoon: 'een telefoonnummer', 'e-mail': 'een e-mailadres', link: 'een link of website', social: 'een app of social media', omweg: 'een verzoek om buiten het platform contact op te nemen' }[h.kind]))));
  const after = who === 'schilder' ? 'Zodra de klant jou kiest en je bevestigt, krijgen jullie elkaars gegevens.' : 'Zodra je een schilder kiest en hij bevestigt, krijgen jullie elkaars gegevens.';
  return `Je tekst lijkt ${kinds.join(' en ')} te bevatten. Contactgegevens delen kan pas na de keuze. ${after} Pas je tekst aan en probeer het opnieuw.`;
}

/** For showing older text: hide anything that looks like contact details. */
export function maskContact(input: string): string {
  if (!hasContact(input)) return input;
  return input
    .split(/(\n+)/)
    .map((line) => (hasContact(line) ? '[contactgegevens verborgen]' : line))
    .join('');
}
