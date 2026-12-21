import { RATE_PER_M2, euro } from './budget';

/**
 * Prijsgidsen per soort schilderwerk (/kosten/[slug]).
 * Bedragen zijn indicaties inclusief materiaal en btw, afgeleid van RATE_PER_M2,
 * zodat site, wizard en gidsen altijd dezelfde cijfers tonen.
 */
export type CostGuide = {
  slug: string;
  type: string; // JOB_TYPES value
  title: string; // H1
  metaTitle: string;
  metaDescription: string;
  intro: string;
  examples: [string, number][]; // label, m²
  factors: [string, string][];
  tips: string[];
  faq: [string, string][];
};

export function range(type: string, m2 = 1) {
  const r = RATE_PER_M2[type] ?? 20;
  return [Math.round(r * 0.85 * m2), Math.round(r * 1.15 * m2)] as const;
}

export function rangeText(type: string, m2 = 1) {
  const [lo, hi] = range(type, m2);
  return `${euro(lo)} tot ${euro(hi)}`;
}

const BTW_FAQ: [string, string] = [
  'Betaal ik 9% of 21% btw?',
  'Voor schilderwerk aan een woning die ouder is dan twee jaar geldt op het arbeidsloon het verlaagde btw-tarief van 9%. Op materiaal zoals verf betaal je 21%. Vraag de schilder om arbeid en materiaal apart op de offerte te zetten, dan zie je precies wat je betaalt.',
];

export const COST_GUIDES: CostGuide[] = [
  {
    slug: 'muren-en-plafonds',
    type: 'Muren en plafonds',
    title: 'Wat kost het om muren en plafonds te laten schilderen?',
    metaTitle: 'Muren en plafonds laten schilderen: kosten per m² (prijzen 2027)',
    metaDescription: 'Wat kost een schilder voor muren en plafonds? Indicatie per m², voorbeelden per kamer en waar de prijs van afhangt. Vergelijk gratis reacties van gescreende schilders.',
    intro:
      'Muren en plafonds sausen is de klus die schilders het vaakst doen. Een kamer is meestal in één tot twee dagen klaar. De prijs hangt vooral af van hoeveel er moet worden voorbereid: gaten vullen, scheuren dichtzetten en afplakken kosten vaak meer tijd dan het schilderen zelf.',
    examples: [['Slaapkamer (muren, ca. 35 m²)', 35], ['Woonkamer met plafond (ca. 80 m²)', 80], ['Hele benedenverdieping (ca. 150 m²)', 150]],
    factors: [
      ['Staat van de ondergrond', 'Gladde, eerder gesausde muren gaan snel. Scheuren, oude verflagen of vlekken vragen extra voorstrijken en tijd.'],
      ['Hoogte en bereikbaarheid', 'Hoge plafonds of een vide vragen een steiger of rolsteiger. Een volle kamer die eerst leeg moet, kost ook tijd.'],
      ['Kleurwissel', 'Van donker naar licht heb je vaak een extra laag nodig. Wit op wit is het voordeligst.'],
      ['Soort verf', 'Een goede muurverf dekt beter en gaat langer mee. Voor badkamer en keuken is een vochtbestendige verf nodig.'],
    ],
    tips: [
      'Ruim de kamer zelf leeg en haal schilderijen en stopcontactplaatjes weg. Dat scheelt de schilder tijd en jou geld.',
      'Combineer meerdere kamers in één opdracht. De voorrijkosten en het opzetten tellen dan maar één keer.',
      'Vraag welke verf de schilder gebruikt en hoeveel lagen er in de prijs zitten.',
    ],
    faq: [
      ['Hoeveel m² is een gemiddelde kamer?', 'Reken voor de muren: omtrek van de kamer maal de hoogte, min ramen en deuren. Een slaapkamer van 3 bij 4 meter met 2,6 meter hoogte heeft ongeveer 35 m² muur. Het plafond is lengte maal breedte, hier 12 m².'],
      ['Hoe lang duurt het?', 'Een gemiddelde kamer is in één tot twee dagen klaar, inclusief voorbereiding en twee lagen. Een hele verdieping kost meestal drie tot vijf dagen.'],
      ['Is latex spuiten goedkoper?', 'Bij grote, lege ruimtes vaak wel, omdat spuiten sneller gaat. In een bewoond huis moet alles goed worden afgedekt; dan is rollen soms voordeliger.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'latex-spuiten',
    type: 'Latex spuitwerk',
    title: 'Wat kost latex spuiten per m²?',
    metaTitle: 'Latex spuiten: kosten per m² en wanneer het loont (prijzen 2027)',
    metaDescription: 'Wat kost het om muren en plafonds te laten latex spuiten? Prijs per m², rekenvoorbeelden en wanneer spuiten goedkoper is dan rollen. Vraag gratis reacties aan.',
    intro:
      'Met latex spuiten zet een schilder in korte tijd een strak, egaal resultaat op grote muren en plafonds. Het is vooral voordelig bij nieuwbouw, een lege woning of een bedrijfsruimte. Alles wat niet geverfd mag worden, moet goed worden afgeplakt; in een volle woning maakt dat het verschil in prijs.',
    examples: [['Appartement nieuwbouw (ca. 150 m²)', 150], ['Eengezinswoning, alle wanden (ca. 300 m²)', 300], ['Bedrijfsruimte (ca. 600 m²)', 600]],
    factors: [
      ['Leeg of bewoond', 'Een lege ruimte spuit je in één keer. In een bewoonde woning moet eerst alles worden afgedekt, dat kost tijd.'],
      ['Totale oppervlakte', 'Hoe groter het oppervlak, hoe lager de prijs per m². Onder de 50 m² is rollen vaak goedkoper.'],
      ['Ondergrond', 'Nieuw stucwerk of gipsplaat moet soms eerst worden voorgestreken. Dat zit niet altijd in de m²-prijs.'],
      ['Spuitplamuur of latex', 'Spuitplamuur (structuur) is een andere klus dan een gladde latex. Vraag wat je krijgt.'],
    ],
    tips: [
      'Laat spuiten gebeuren vóór de vloer, keuken en kasten erin gaan. Dat scheelt afplakken.',
      'Vraag of afplakken, voorstrijken en twee lagen in de prijs zitten.',
      'Bekijk foto’s van eerder spuitwerk van de schilder: een egale afwerking zie je het best bij strijklicht.',
    ],
    faq: [
      ['Is latex spuiten beter dan rollen?', 'Niet beter, wel sneller op grote vlakken en vaak egaler. Op kleine of volle ruimtes is rollen meestal handiger en voordeliger.'],
      ['Hoe lang moet nieuw stucwerk drogen?', 'Reken op enkele weken, afhankelijk van de dikte en de ventilatie. Een schilder meet het vochtgehalte voordat hij begint.'],
      ['Kan ik in huis blijven tijdens het spuiten?', 'Dat kan, maar de ruimte waarin gespoten wordt, is die dag niet bruikbaar. Latex is watergedragen en droogt snel.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'kozijnen-schilderen',
    type: 'Kozijnen en deuren',
    title: 'Wat kost het om kozijnen en deuren te laten schilderen?',
    metaTitle: 'Kozijnen schilderen: kosten per m² en per kozijn (prijzen 2027)',
    metaDescription: 'Wat kost het om kozijnen, ramen en deuren te laten schilderen? Indicatie per m², voorbeelden voor een heel huis en waar je op let. Vergelijk gratis reacties.',
    intro:
      'Kozijnen en deuren zijn precisiewerk: schuren, kitten, gronden en twee keer aflakken. Daardoor ligt de prijs per m² hoger dan bij muren. Wie het houtwerk op tijd laat schilderen, voorkomt houtrot en dat scheelt later veel geld.',
    examples: [['Voordeur met kozijn (ca. 6 m²)', 6], ['Alle binnendeuren en kozijnen (ca. 30 m²)', 30], ['Alle kozijnen buiten, rijtjeshuis (ca. 45 m²)', 45]],
    factors: [
      ['Houtrot en schade', 'Rotte plekken moeten eerst worden uitgefreesd en hersteld. Dat wordt vaak per plek of per uur gerekend.'],
      ['Binnen of buiten', 'Buiten vraagt weerbestendige verf, vaak een steiger en droog weer. Dat maakt het duurder dan binnen.'],
      ['Aantal lagen en kleur', 'Een kleurwissel of slecht hout vraagt een extra grondlaag.'],
      ['Glas en kit', 'Nieuwe kitnaden of glaslatten maken de klus groter. Vraag of dat in de prijs zit.'],
    ],
    tips: [
      'Laat buitenhoutwerk ongeveer elke vijf tot zeven jaar schilderen, eerder aan de zon- en regenkant.',
      'Plan buitenwerk tussen april en september, als het droog is en niet te koud.',
      'Vraag of de schilder houtrot herstelt en hoe hij dat in de offerte opneemt.',
    ],
    faq: [
      ['Hoe weet ik of mijn kozijnen geschilderd moeten worden?', 'Bladderende verf, kale plekken of zacht hout zijn duidelijke tekenen. Druk met een schroevendraaier op het hout bij de onderdorpel: geeft het mee, dan is er houtrot.'],
      ['Wordt er per kozijn of per m² gerekend?', 'Allebei komt voor. Een m²-prijs is makkelijker te vergelijken. Vraag bij een prijs per kozijn welke maten erbij horen.'],
      ['Hoe lang gaat het schilderwerk mee?', 'Buiten meestal vijf tot zeven jaar, binnen veel langer. Goed voorwerk is bepalend.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'buitenschilderwerk',
    type: 'Buitengevel / houtwerk',
    title: 'Wat kost buitenschilderwerk?',
    metaTitle: 'Buitenschilderwerk: kosten per m² voor gevel en houtwerk (prijzen 2027)',
    metaDescription: 'Wat kost het om je huis buiten te laten schilderen? Prijs per m² voor gevel en houtwerk, voorbeelden, de beste periode en hoe je bespaart. Vergelijk gratis reacties.',
    intro:
      'Buitenschilderwerk beschermt je huis tegen regen, zon en vorst. De prijs hangt sterk af van de staat van het houtwerk en of er een steiger nodig is. Een goede schilder begint met een inspectie en zegt eerlijk wat er hersteld moet worden.',
    examples: [['Houtwerk tussenwoning (ca. 40 m²)', 40], ['Houtwerk twee-onder-een-kap (ca. 60 m²)', 60], ['Gevel en houtwerk vrijstaand (ca. 120 m²)', 120]],
    factors: [
      ['Steiger of hoogwerker', 'Vanaf de eerste verdieping is vaak een steiger nodig. Die kan een flink deel van de prijs zijn.'],
      ['Staat van het hout', 'Houtrot, losse kit en kaal hout betekenen meer voorwerk dan alleen opschuren en aflakken.'],
      ['Gevel sauzen of houtwerk', 'Een stenen gevel sauzen is een andere klus dan kozijnen lakken. Vraag beide apart in de offerte.'],
      ['Seizoen', 'In het voorjaar en de zomer zijn schilders het drukst. Wie vroeg plant, heeft meer keus.'],
    ],
    tips: [
      'Vraag offertes aan in de winter of het vroege voorjaar, dan kun je kiezen wanneer het werk gebeurt.',
      'Combineer met de buren als jullie toch een steiger nodig hebben. Dat scheelt allebei.',
      'Vraag naar de garantie op het schilderwerk en wat daar wel en niet onder valt.',
    ],
    faq: [
      ['Wanneer is de beste tijd voor buitenschilderwerk?', 'Meestal van april tot en met september. Het moet droog zijn en de temperatuur moet volgens het verfvoorschrift hoog genoeg zijn, ook ’s nachts.'],
      ['Hoe vaak moet het buitenhoutwerk geschilderd worden?', 'Ongeveer elke vijf tot zeven jaar. Kozijnen op het zuiden en westen hebben het zwaarder en hebben soms eerder onderhoud nodig.'],
      ['Wat als de schilder houtrot vindt?', 'Een goede schilder meldt dat vooraf en geeft een prijs voor het herstel. Spreek af dat meerwerk alleen gebeurt na jouw akkoord.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'trap-schilderen',
    type: 'Trap en trapgat',
    title: 'Wat kost het om een trap of trapgat te laten schilderen?',
    metaTitle: 'Trap en trapgat laten schilderen: kosten en tips (prijzen 2027)',
    metaDescription: 'Wat kost het om je trap of trapgat te laten schilderen? Indicatie per m², voorbeelden en waar je op let bij lakwerk dat veel wordt belopen. Vergelijk gratis reacties.',
    intro:
      'Een trap wordt elke dag belopen, dus de lak moet slijtvast zijn. Het trapgat is lastig bereikbaar en vraagt vaak een trapsteiger. Daardoor kost dit werk per m² meer dan een gewone kamer, maar het resultaat zie je elke dag.',
    examples: [['Open trap, treden en leuning (ca. 12 m²)', 12], ['Dichte trap met stootborden (ca. 18 m²)', 18], ['Trapgat over twee verdiepingen (ca. 45 m²)', 45]],
    factors: [
      ['Lakken of sausen', 'Treden en leuningen worden gelakt, de wanden van het trapgat gesausd. Lakwerk is arbeidsintensiever.'],
      ['Hoogte van het trapgat', 'Hoe hoger, hoe meer steigerwerk. Dat bepaalt een groot deel van de prijs.'],
      ['Gebruik tijdens de klus', 'Een trap die gebruikt moet blijven, wordt in delen gelakt: om en om treden. Dat duurt langer.'],
      ['Oude lagen', 'Afbladderende of glanzende oude lak moet eerst goed worden geschuurd.'],
    ],
    tips: [
      'Vraag om een slijtvaste traplak, geen gewone deurlak.',
      'Bespreek vooraf hoe je tijdens de klus boven komt.',
      'Combineer het trapgat met de overloop en hal; dan staat de steiger er maar één keer.',
    ],
    faq: [
      ['Hoe lang duurt het om een trap te lakken?', 'Reken op twee tot vier dagen, omdat elke laag moet drogen en treden vaak om en om worden gelakt.'],
      ['Kan ik de trap tussendoor gebruiken?', 'Meestal wel, als de schilder om en om lakt. Spreek het vooraf af.'],
      ['Welke kleur is praktisch?', 'Een iets donkerdere tint op de treden verbergt slijtage en vuil beter dan wit.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'behang-en-glasvlies',
    type: 'Behang en glasvlies',
    title: 'Wat kost behangen of glasvlies laten aanbrengen?',
    metaTitle: 'Glasvlies en behang laten aanbrengen: kosten per m² (prijzen 2027)',
    metaDescription: 'Wat kost het om glasvlies of behang te laten aanbrengen? Prijs per m² inclusief sauzen, voorbeelden en wanneer glasvlies een slimme keus is. Vergelijk gratis reacties.',
    intro:
      'Glasvlies is een sterke, overschilderbare wandafwerking die kleine scheurtjes en oneffenheden wegwerkt. Het is ideaal voor oudere muren die niet meer mooi glad zijn. Behang is meer een sfeerkeuze. In beide gevallen bepaalt de voorbereiding een groot deel van de prijs.',
    examples: [['Eén wand (ca. 12 m²)', 12], ['Slaapkamer rondom (ca. 35 m²)', 35], ['Woonkamer en hal (ca. 90 m²)', 90]],
    factors: [
      ['Oud behang verwijderen', 'Oude lagen eraf stomen kost tijd. Vraag of dat in de prijs zit.'],
      ['Glasvlies plus sauzen', 'Glasvlies wordt na het plakken nog twee keer gesausd. Een m²-prijs zonder sauswerk is niet te vergelijken.'],
      ['Soort behang', 'Vliesbehang is makkelijker te verwerken dan papierbehang of behang met een patroon dat moet aansluiten.'],
      ['Staat van de muur', 'Grote gaten of losse stuclagen moeten eerst worden hersteld.'],
    ],
    tips: [
      'Kies glasvlies bij muren met haarscheurtjes: het werkt ze weg en je kunt later gewoon overschilderen.',
      'Vraag naar het patroon of de structuur: fijn glasvlies oogt bijna glad.',
      'Bestel bij behang met patroon iets extra voor de aansluiting.',
    ],
    faq: [
      ['Is glasvlies duurder dan sauzen?', 'Ja, omdat er eerst wordt geplakt en daarna nog twee keer gesausd. Het voordeel is dat je een sterke, strakke wand krijgt waar je jaren mee vooruit kunt.'],
      ['Kan glasvlies over oud behang?', 'Liever niet. Oud behang moet er meestal eerst af, anders kan alles samen loslaten.'],
      ['Hoe lang duurt het?', 'Een kamer is meestal in twee dagen klaar: plakken, drogen en twee keer sauzen.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'huis-schilderen',
    type: 'Compleet huis',
    title: 'Wat kost het om een heel huis te laten schilderen?',
    metaTitle: 'Heel huis laten schilderen: kosten binnen en buiten (prijzen 2027)',
    metaDescription: 'Wat kost het om je hele huis te laten schilderen? Indicatie per m², voorbeelden voor appartement en eengezinswoning en hoe je de klus slim plant. Vergelijk gratis reacties.',
    intro:
      'Bij een verhuizing of verbouwing laten veel mensen het hele huis in één keer schilderen. Dat is per m² voordeliger dan los per kamer, en je hebt maar één keer de rommel. Een goede planning per ruimte maakt het verschil.',
    examples: [['Appartement binnen (ca. 180 m²)', 180], ['Eengezinswoning binnen (ca. 300 m²)', 300], ['Vrijstaand huis binnen (ca. 450 m²)', 450]],
    factors: [
      ['Leeg of bewoond', 'Een leeg huis schildert veel sneller. Vlak voor of na de verhuizing is het voordeligst.'],
      ['Mix van werk', 'Muren, plafonds, deuren, kozijnen en de trap hebben elk een andere prijs. Vraag een uitsplitsing.'],
      ['Spuiten of rollen', 'Bij een leeg huis kan latex spuiten flink schelen.'],
      ['Planning', 'Wie flexibel is in de startdatum, kan vaak beter onderhandelen.'],
    ],
    tips: [
      'Plan het schilderwerk tussen de sleuteloverdracht en de verhuizing.',
      'Laat de schilder vóór de vloer en keuken komen als dat kan.',
      'Vraag een offerte per ruimte, dan kun je makkelijk iets schrappen als het budget krap is.',
    ],
    faq: [
      ['Hoe lang duurt het om een heel huis te schilderen?', 'Een appartement kost meestal een week, een eengezinswoning één tot twee weken, afhankelijk van hoeveel lakwerk er is.'],
      ['Moet ik met meerdere schilders werken?', 'Nee, juist niet. Eén schilder voor het geheel is overzichtelijk en vaak voordeliger.'],
      ['Wat zit er meestal niet in de prijs?', 'Houtrot herstellen, stucwerk, oud behang verwijderen en meubels verplaatsen. Vraag het na.'],
      BTW_FAQ,
    ],
  },
  {
    slug: 'bedrijfspand-schilderen',
    type: 'Zakelijk / bedrijfspand',
    title: 'Wat kost het om een bedrijfspand te laten schilderen?',
    metaTitle: 'Bedrijfspand of kantoor laten schilderen: kosten per m² (prijzen 2027)',
    metaDescription: 'Wat kost schilderwerk voor kantoor, winkel, bedrijfshal of VvE? Prijs per m², voorbeelden en waar je op let bij zakelijke schilders. Vergelijk gratis reacties.',
    intro:
      'Zakelijk schilderwerk gaat vaak om grote oppervlakken en een strakke planning, zodat het werk de zaak zo min mogelijk stoort. Denk aan avond- of weekendwerk, meerjarig onderhoud en duidelijke afspraken over veiligheid.',
    examples: [['Kantoorunit (ca. 250 m²)', 250], ['Winkel met magazijn (ca. 500 m²)', 500], ['Bedrijfshal of VvE-trappenhuizen (ca. 1.000 m²)', 1000]],
    factors: [
      ['Werktijden', 'Werken buiten openingstijden is vaak duurder, maar scheelt omzetverlies.'],
      ['Hoogte en materieel', 'Hallen en trappenhuizen vragen hoogwerkers of steigers.'],
      ['Eisen en certificaten', 'Sommige panden vragen speciale verf, bijvoorbeeld brandvertragend of geschikt voor voedselbedrijven.'],
      ['Meerjarenplan', 'Bij een VvE of vastgoed is een onderhoudsplan over meerdere jaren vaak voordeliger.'],
    ],
    tips: [
      'Vraag naar referenties van vergelijkbare zakelijke projecten.',
      'Leg planning, werktijden en oplevering vast in de opdracht.',
      'Btw: voor zakelijke panden geldt 21% btw, die je als ondernemer meestal kunt verrekenen.',
    ],
    faq: [
      ['Kan er buiten kantoortijd worden gewerkt?', 'Ja, veel schildersbedrijven werken ’s avonds of in het weekend. Zet het in je opdracht, dan reageren alleen schilders die dat kunnen.'],
      ['Wat is een meerjarenonderhoudsplan?', 'Een planning van het schilderwerk over vijf tot tien jaar. Je spreidt de kosten en voorkomt dure schade door achterstallig onderhoud.'],
      ['Werken jullie ook voor VvE’s?', 'Ja. Plaats de opdracht namens de VvE en beschrijf om welke delen van het gebouw het gaat.'],
    ],
  },
];

export function findCostGuide(slug: string) {
  return COST_GUIDES.find((g) => g.slug === slug);
}

export function costGuideForType(type: string) {
  return COST_GUIDES.find((g) => g.type === type);
}
