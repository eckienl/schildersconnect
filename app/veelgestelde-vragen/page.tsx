import Link from 'next/link';
import { PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';
import { LegalPage } from '../components/LegalPage';

export const metadata = { title: 'Veelgestelde vragen – SchildersConnect' };

const PARTICULIER: [string, string][] = [
  ['Wat kost het om een opdracht te plaatsen?', 'Niets. Plaatsen, reacties ontvangen en een schilder kiezen is gratis en vrijblijvend.'],
  ['Wie krijgt mijn telefoonnummer?', 'Alleen de schilders die jij kiest en die daarna bevestigen, maximaal 3 per opdracht. Andere schilders zien alleen je plaats en de eerste cijfers van je postcode.'],
  ['Hoe snel krijg ik reacties?', 'Meestal binnen 24 uur. Garanderen kunnen we het niet: het hangt af van hoeveel schilders er in jouw regio beschikbaar zijn.'],
  ['Kan ik mijn opdracht nog aanpassen?', 'Ja, zolang hij open staat. Ga naar je opdracht en klik op Bewerken. Heb je al een schilder gekozen, dan ligt het budget vast.'],
  ['Zijn de schilders gecontroleerd?', 'Ja. We controleren elke schilder voordat hij opdrachten ziet: KvK-inschrijving, verzekering en portfolio.'],
];
const SCHILDER: [string, string][] = [
  ['Wat kost SchildersConnect voor een schilder?', `Aanmelden en reageren is gratis. Je betaalt alleen als een klant jou kiest: ${leadPriceText()} per lead, voor elke klus hetzelfde. Er is geen abonnement en je zet geen tegoed vooraf.`],
  ['Wat is een lead precies?', 'Een klant die jou zelf heeft gekozen uit de reacties op zijn opdracht. Pas dan betaal je, en krijg je naam, telefoonnummer, e-mail en adres. Een klant kiest maximaal 3 schilders per opdracht.'],
  ['Hoe betaal ik?', `Met iDEAL, direct nadat de klant jou kiest. Je hebt ${PAY_WINDOW_HOURS} uur om te bevestigen; daarna vervalt de keuze en kan de klant iemand anders kiezen. Je krijgt meteen een factuur met btw.`],
  ['Krijg ik mijn geld terug als ik de opdracht niet krijg?', 'Nee. Een lead betekent contact met een klant die jou koos; of je de opdracht krijgt hangt af van je offerte en het gesprek. Je krijgt je geld wel terug als de klant onbereikbaar of nep is, of als de opdracht duidelijk niet klopt met de omschrijving. Je ontvangt dan een creditnota.'],
  ['Kan ik het aantal leads beperken?', 'Ja. Bij Betalingen stel je een weeklimiet in: het maximale aantal klanten dat je per 7 dagen kan kiezen. Is de limiet bereikt, dan kunnen klanten je tijdelijk niet kiezen.'],
  ['Hoeveel schilders reageren er op een opdracht?', 'Maximaal 8 schilders kunnen reageren, en de klant kiest er maximaal 3. Zo heb je meer kans dan op platforms waar een aanvraag naar veel vakmensen gaat.'],
  ['Mag ik de klant al bellen voordat hij mij kiest?', 'Nee. Contactgegevens zijn pas zichtbaar nadat de klant jou kiest en je de lead hebt betaald. Contact buiten het platform om daarvoor is niet toegestaan.'],
];

export default function Page() {
  return (
    <LegalPage title="Veelgestelde vragen">
      <h2>Voor opdrachtgevers</h2>
      <div className="faq">{PARTICULIER.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      <h2>Voor schilders</h2>
      <div className="faq">{SCHILDER.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      <p style={{ marginTop: 24 }}>Staat je vraag er niet bij? <Link href="/contact">Neem contact op</Link>.</p>
    </LegalPage>
  );
}
