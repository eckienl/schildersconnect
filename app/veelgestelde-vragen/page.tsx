import Link from 'next/link';
import { JsonLd, faqPage } from '../components/JsonLd';
import { PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';
import { LegalPage } from '../components/LegalPage';

export const metadata = { title: 'Veelgestelde vragen – SchildersConnect' };

const PARTICULIER: [string, string][] = [
  ['Wat kost het om een opdracht te plaatsen?', 'Niets. Plaatsen, reacties ontvangen en een schilder kiezen is gratis en vrijblijvend.'],
  ['Wie krijgt mijn telefoonnummer?', 'Alleen de schilders die jij kiest en die daarna bevestigen. Je kiest er maximaal 3, ook tegelijk, zodat je offertes kunt vergelijken. Andere schilders zien alleen je plaats en de eerste cijfers van je postcode.'],
  ['Hoe snel krijg ik reacties?', 'Dat kunnen we niet beloven, en ook niet dat er op elke klus een reactie komt. Het hangt af van hoeveel schilders er in jouw regio beschikbaar zijn. We mailen je zodra er een reactie binnenkomt. Komt er na een paar dagen niets, pas dan je omschrijving aan of neem contact met ons op.'],
  ['Kan ik mijn opdracht nog aanpassen?', 'Ja, zolang hij open staat. Ga naar je opdracht en klik op Bewerken. Heb je al een schilder gekozen, dan ligt het budget vast.'],
  ['Zijn de schilders gecontroleerd?', 'We kijken van elke schilder de KvK-inschrijving na voordat hij opdrachten ziet. Of een schilder verzekerd is, geeft hij zelf op; vraag daarom om een bewijs voordat het werk begint. De kwaliteit van zijn werk beoordelen we niet.'],
  ['Zijn de beoordelingen echt?', 'Alleen een klant die de schilder via SchildersConnect heeft gekozen kan een beoordeling geven, nadat de schilder de lead heeft betaald, en maar één keer per schilder die hij kiest. We tonen ook negatieve beoordelingen. Of het werk is uitgevoerd controleren we niet; het is de eigen ervaring van de klant.'],
];
const SCHILDER: [string, string][] = [
  ['Ziet de klant mijn bedrijfsnaam?', 'Pas als de klant jou kiest en je de lead hebt betaald. Daarvoor ben je voor de klant “Schilder A uit jouw plaats”, met je beoordeling, bericht en prijsindicatie. Zo kan niemand je buiten het platform om opzoeken, en kies je klant op je aanbod. Zet daarom je naam of website niet in je bericht.'],
  ['Wat kost SchildersConnect voor een schilder?', `${leadPriceText()} per lead, voor elke klus hetzelfde. Je betaalt alleen als een klant jou kiest; er zijn geen andere kosten.`],
  ['Wat is een lead precies?', 'Een klant die jou zelf heeft gekozen uit de reacties op zijn opdracht. Pas dan betaal je, en krijg je naam, telefoonnummer, e-mail en adres. Een klant kiest maximaal 3 schilders per klus, dus je deelt de klant met hooguit 2 anderen; bevestig je binnen 48 uur niet, dan vervalt de keuze (laat je dat drie keer gebeuren, dan staat je account 14 dagen op pauze); je eigen lead blijft gewoon van jou.'],
  ['Hoe betaal ik?', `Met iDEAL, direct nadat de klant jou kiest. Je hebt ${PAY_WINDOW_HOURS} uur om te bevestigen; daarna vervalt de keuze en kan de klant iemand anders kiezen. Je krijgt meteen een factuur met btw.`],
  ['Krijg ik mijn geld terug als ik de opdracht niet krijg?', 'Nee. Een lead betekent contact met een klant die jou zelf koos; of je de opdracht krijgt hangt af van je offerte en het gesprek. Alleen als er door een fout van ons iets misgaat, bijvoorbeeld als je na betaling de contactgegevens niet krijgt, herstellen we dat of betalen we de lead terug. Vermoed je een nepaanvraag, meld het dan bij de opdracht, dan pakken wij het aan.'],
  ['Kan ik het aantal leads beperken?', 'Ja. Bij Betalingen stel je een weeklimiet in: het maximale aantal klanten dat je per 7 dagen kan kiezen. Is de limiet bereikt, dan kunnen klanten je tijdelijk niet kiezen.'],
  ['Hoeveel schilders reageren er op een opdracht?', 'Maximaal 8 schilders kunnen reageren, en de klant kiest er maximaal 3 om offertes van te krijgen. Zodra hij 3 schilders heeft gekozen, sluit de klus. Nooit meer dan 3 schilders per klus, anders dan op platforms waar een aanvraag naar een hele rij vakmensen gaat. Wijst de klant een reactie af, dan komt er een plek vrij.'],
  ['Mag ik de klant al bellen voordat hij mij kiest?', 'Nee. Contactgegevens zijn pas zichtbaar nadat de klant jou kiest en je de lead hebt betaald. Contact buiten het platform om daarvoor is niet toegestaan.'],
];

export default function Page() {
  return (
    <LegalPage title="Veelgestelde vragen">
      <JsonLd data={faqPage([...PARTICULIER, ...SCHILDER] as [string, string][])} />
      <h2>Voor opdrachtgevers</h2>
      <div className="faq">{PARTICULIER.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      <h2>Voor schilders</h2>
      <div className="faq">{SCHILDER.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      <p style={{ marginTop: 24 }}>Staat je vraag er niet bij? <Link href="/contact">Neem contact op</Link>.</p>
    </LegalPage>
  );
}
