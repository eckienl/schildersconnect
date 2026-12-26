/** Tips en uitleg (/tips/[slug]): praktische artikelen die mensen zoeken voordat ze een schilder inhuren. */
export type Article = {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  sections: { h: string; p: string[]; list?: string[] }[];
};

export const ARTICLES: Article[] = [
  {
    slug: 'goede-schilder-kiezen',
    title: 'Een goede schilder kiezen: hier let je op',
    metaTitle: 'Een goede schilder kiezen: 5 dingen om op te letten',
    metaDescription: 'Hoe vind je een betrouwbare schilder? Waar je op let bij KvK, verzekering, offerte, garantie en planning, en welke vragen je stelt voordat je kiest.',
    intro:
      'Een schilder kies je niet alleen op prijs. Het verschil tussen een mooi resultaat en een klus die je twee keer moet laten doen, zit in het voorwerk, de verf en de afspraken. Met deze punten maak je een goede keus.',
    sections: [
      {
        h: 'Controleer KvK en verzekering',
        p: ['Een professionele schilder staat ingeschreven bij de KvK en heeft een bedrijfsaansprakelijkheidsverzekering. Gaat er iets mis in je huis, dan is de schade gedekt. Op SchildersConnect kijken we de KvK-inschrijving na voordat een schilder mag reageren. Vraag de schilder zelf om een bewijs van zijn verzekering.'],
      },
      {
        h: 'Kijk naar eerder werk',
        p: ['Vraag om foto’s van vergelijkbare klussen of een adres waar je kunt gaan kijken. Let vooral op strakke lijnen langs plafonds en kozijnen: daar zie je vakmanschap.'],
      },
      {
        h: 'Vraag wat er in de prijs zit',
        p: ['Een lage prijs zegt weinig als er niets in zit. Een goede offerte noemt het voorwerk, het aantal lagen, de verf en wat er gebeurt bij meerwerk.'],
        list: ['Voorbereiding: schuren, vullen, kitten, afplakken', 'Aantal lagen en merk of soort verf', 'Steiger of materieel', 'Opruimen en afvoeren van afval', 'Btw: 9% op arbeid bij woningen ouder dan twee jaar'],
      },
      {
        h: 'Spreek planning en garantie af',
        p: ['Leg vast wanneer de schilder begint, hoe lang het duurt en wat er gebeurt bij slecht weer. Vraag ook naar garantie op het schilderwerk, vooral buiten.'],
      },
      {
        h: 'Let op je gevoel',
        p: ['Komt de schilder eerst kijken, stelt hij goede vragen en legt hij uit waarom hij iets adviseert? Dat zegt veel over hoe hij werkt. Druk om snel te tekenen of contant te betalen zonder factuur zijn juist waarschuwingen.'],
      },
    ],
  },
  {
    slug: 'offertes-schilders-vergelijken',
    title: 'Offertes van schilders vergelijken',
    metaTitle: 'Offertes van schilders vergelijken: zo doe je dat eerlijk',
    metaDescription: 'Hoe vergelijk je offertes van schilders? Waarom de laagste prijs niet altijd de goedkoopste is, welke posten je naast elkaar legt en welke vragen je stelt.',
    intro:
      'Twee offertes met een totaalbedrag zeggen weinig als je niet weet wat erin zit. Leg ze naast elkaar op dezelfde punten, dan zie je snel welke schilder echt de beste prijs-kwaliteit biedt.',
    sections: [
      {
        h: 'Vergelijk dezelfde hoeveelheid werk',
        p: ['Controleer of elke schilder met dezelfde m² en dezelfde onderdelen rekent. Laat de ene de deuren en kozijnen weg, dan is zijn prijs vanzelf lager.'],
      },
      {
        h: 'Kijk naar arbeid en materiaal apart',
        p: ['Arbeid en materiaal apart vermeld maakt de offerte eerlijker te vergelijken. Het helpt ook bij de btw: op arbeid aan woningen ouder dan twee jaar geldt 9%, op materiaal 21%.'],
      },
      {
        h: 'Let op stelposten en meerwerk',
        p: ['Een stelpost is een geschat bedrag, bijvoorbeeld voor houtrot. Spreek af dat meerwerk pas gebeurt na jouw akkoord, met een vaste prijs of uurtarief.'],
      },
      {
        h: 'Weeg kwaliteit mee',
        p: ['Een schilder die meer voorwerk doet of betere verf gebruikt, is vaak iets duurder maar gaat langer mee. Buitenwerk dat zeven jaar meegaat in plaats van vier, is uiteindelijk goedkoper.'],
      },
      {
        h: 'Zo werkt het op SchildersConnect',
        p: ['Schilders reageren op je opdracht met een bericht en een prijsindicatie. Je vergelijkt ze rustig en kiest er één. Pas dan krijgt die schilder je contactgegevens, komt hij kijken en maakt hij een offerte.'],
      },
    ],
  },
  {
    slug: 'buitenschilderwerk-plannen',
    title: 'Buitenschilderwerk plannen: wanneer en hoe vaak',
    metaTitle: 'Buitenschilderwerk plannen: beste periode en hoe vaak schilderen',
    metaDescription: 'Wanneer laat je het buitenschilderwerk doen en hoe vaak is nodig? Over de beste maanden, het weer, houtrot voorkomen en op tijd een schilder vinden.',
    intro:
      'Buitenschilderwerk is onderhoud: het beschermt je kozijnen en gevel tegen vocht en houtrot. Wie op tijd plant, heeft de meeste keus uit schilders en voorkomt dure reparaties.',
    sections: [
      {
        h: 'De beste periode',
        p: ['Meestal van april tot en met september. De verf moet kunnen drogen: het moet droog zijn en de temperatuur moet volgens het voorschrift van de verf hoog genoeg zijn, ook ’s nachts. Bij regen, mist of vorst stopt een goede schilder.'],
      },
      {
        h: 'Hoe vaak is nodig?',
        p: ['Reken op ongeveer elke vijf tot zeven jaar voor het houtwerk. De kant op het zuiden en westen krijgt de meeste zon en regen en heeft soms eerder onderhoud nodig. Tussendoor een keer per jaar schoonmaken en kleine plekken bijwerken verlengt de levensduur.'],
      },
      {
        h: 'Signalen dat het tijd is',
        p: ['Wacht niet tot de verf eraf hangt. Deze tekenen betekenen dat je moet gaan plannen:'],
        list: ['Bladderende of gebarsten verf', 'Kale plekken op de onderdorpel', 'Losse of gescheurde kitnaden', 'Hout dat zacht aanvoelt bij drukken'],
      },
      {
        h: 'Op tijd een schilder vinden',
        p: ['In het voorjaar zijn goede schilders snel volgeboekt. Plaats je opdracht daarom in de winter of het vroege voorjaar. Dan kun je rustig vergelijken en kiezen wanneer het werk gebeurt.'],
      },
    ],
  },
];

export function findArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
