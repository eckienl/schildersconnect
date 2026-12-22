// Business rules in one place.

/**
 * A customer chooses one painter at a time. If it doesn't work out after that painter has paid, the customer
 * may choose one other painter: at most this many paid leads per job, never two at once (enforced in select_response).
 */
export const MAX_CHOSEN_PER_JOB = 2;
/** Painters can react for free, up to this many reactions per job. */
export const MAX_RESPONSES_PER_JOB = 8;
export const VAT = 0.21;

/**
 * Price per lead in cents, excl. VAT. A lead = the customer chooses this painter. The painter pays via iDEAL
 * and then gets the customer's contact details. One fixed price for every job: simple and clear.
 */
export const LEAD_PRICE_CENTS = 2500;
/** Hours a painter has to pay after being chosen; after that the choice lapses and the customer can choose someone else. */
export const PAY_WINDOW_HOURS = 48;

/**
 * Internal job size classes. Not used for pricing any more (every lead costs the same), only to describe a job.
 * MATCH_COST stays because older rows and the jobs table still carry it.
 */
export const MATCH_COST = { klein: 10, middel: 20, groot: 35, extra: 50 } as const;
export const SIZE_CLASSES = [
  { id: 'klein', name: 'Klein', range: 'tot € 500', from: 0 },
  { id: 'middel', name: 'Middel', range: '€ 500 – € 2.000', from: 500 },
  { id: 'groot', name: 'Groot', range: '€ 2.000 – € 5.000', from: 2000 },
  { id: 'extra', name: 'Extra groot', range: 'boven € 5.000', from: 5000 },
] as const;

/** Euro amount with cents, e.g. 51.43 -> "€ 51,43". */
export function eur(amount: number) {
  return new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}
export const exVat = (cents: number) => cents / 100;
export const inclVat = (cents: number) => Math.round(cents * (1 + VAT)) / 100;

/** "€ 25,00 excl. btw (€ 30,25 incl. btw)" */
export const leadPriceText = () => `${eur(exVat(LEAD_PRICE_CENTS))} excl. btw (${eur(inclVat(LEAD_PRICE_CENTS))} incl. btw)`;

export const JOB_TYPES = [
  'Muren en plafonds',
  'Latex spuitwerk',
  'Kozijnen en deuren',
  'Buitengevel / houtwerk',
  'Trap en trapgat',
  'Behang en glasvlies',
  'Compleet huis',
  'Zakelijk / bedrijfspand',
  'Overig',
] as const;

export const SUBSTRATES = ['Weet ik niet', 'Stucwerk', 'Hout', 'Gipsplaat', 'Beton / steen', 'Metaal', 'Kunststof', 'Behang / glasvlies'] as const;
export const CONDITIONS = ['Weet ik niet', 'Goed, alleen opfrissen', 'Bladdert of scheurt hier en daar', 'Slecht, veel voorbereiding nodig', 'Nieuw / nog nooit geschilderd'] as const;
export const TIMINGS = ['Zo snel mogelijk', 'Binnen 1 maand', 'Binnen 3 maanden', 'Flexibel / winterperiode'] as const;
export const SPECIALTIES = ['Binnenschilderwerk', 'Buitenschilderwerk', 'Latex spuiten', 'Behangen', 'Houtrot herstel', 'Glaszetten', 'Zakelijk / VvE'] as const;
