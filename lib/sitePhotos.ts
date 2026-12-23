/**
 * Foto's van de site. Zet een foto in public/img/site/ en vul hier de bestandsnaam in;
 * zolang een plek leeg is (null) toont de site een nette, getekende plaatshouder.
 * Gebruik liggende foto's van minstens 1600 px breed (hero: staand, 1200 x 1500).
 */
export const PHOTOS: Record<string, string | null> = {
  hero: 'hero.jpg',        // schilder op de ladder aan een witte gevel (2048 x 864)
  zakelijk: 'zakelijk.jpg', // emmer en roller met logo, schilder op de achtergrond (1672 x 941)
  schilder: null,          // schilder met roller of kwast, voor het blok voor schilders
  'muren-en-plafonds': null,
  'latex-spuiten': null,
  'kozijnen-schilderen': null,
  buitenschilderwerk: null,
  'trap-schilderen': null,
  'behang-en-glasvlies': null,
  'huis-schilderen': null,
  'bedrijfspand-schilderen': null,
};

/** Wat er op een lege plek hoort, zodat je weet welke foto erin moet. */
export const PHOTO_HINTS: Record<string, string> = {
  hero: 'Schilder aan het werk',
  zakelijk: 'Bedrijfspand',
  schilder: 'Schilder met roller',
  'muren-en-plafonds': 'Geschilderde woonkamer',
  'latex-spuiten': 'Latex spuiten',
  'kozijnen-schilderen': 'Kozijnen',
  buitenschilderwerk: 'Gevel en houtwerk',
  'trap-schilderen': 'Trap en trapgat',
  'behang-en-glasvlies': 'Glasvlies',
  'huis-schilderen': 'Heel huis',
  'bedrijfspand-schilderen': 'Bedrijfspand',
};

/** Smaller versions for phones (same photo, 1024 px wide). */
export const PHOTOS_SMALL: Record<string, string> = {
  hero: 'hero-1024.jpg',
  zakelijk: 'zakelijk-1024.jpg',
};
