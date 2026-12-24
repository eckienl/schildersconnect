import { COMPANY } from '@/lib/site';
import { LegalPage } from '../components/LegalPage';

export const metadata = { title: 'Privacyverklaring – SchildersConnect' };

export default function Page() {
  // The address is still missing: leave it out rather than show a placeholder to visitors.
  const address = COMPANY.address.startsWith('[') ? '' : `${COMPANY.address}, `;
  return (
    <LegalPage title="Privacyverklaring" updated="concept december 2026">
      <div className="alert alert-warn" style={{ marginBottom: 20 }}>Concepttekst. Laat deze verklaring nakijken voordat het platform officieel live gaat.</div>
      <p>SchildersConnect brengt mensen met een schilderklus in contact met schilders. Daarvoor hebben we gegevens van je nodig. Hier lees je welke, waarom, en wat je rechten zijn.</p>

      <h2>Wie is verantwoordelijk?</h2>
      <p>SchildersConnect is van {COMPANY.name}, {address}KvK {COMPANY.kvk}. Vragen over je gegevens? Mail naar {COMPANY.email}.</p>

      <h2>Welke gegevens gebruiken we?</h2>
      <ul>
        <li><strong>Van opdrachtgevers:</strong> naam, e-mailadres, telefoonnummer, postcode en plaats, de omschrijving van je klus, je budget en je foto&rsquo;s.</li>
        <li><strong>Van schilders:</strong> naam, e-mailadres, telefoonnummer, bedrijfsgegevens (zoals KvK-nummer, vestigingsplaats en website), of je verzekerd bent, je reacties en je betalingen en facturen.</li>
        <li><strong>Van iedereen met een account:</strong> beoordelingen die je geeft of krijgt, en gegevens om je account te beveiligen: wanneer je inlogt, je IP-adres en je apparaat.</li>
        <li><strong>Als je je aanmeldt voor de start:</strong> je e-mailadres en of je klant of schilder bent.</li>
      </ul>

      <h2>Waarvoor, en waarom mag dat?</h2>
      <ul>
        <li><strong>Je in contact brengen</strong> met een schilder of klant, en je mailen over je klus, reacties en leads. Dat is nodig voor de afspraak die we met je hebben.</li>
        <li><strong>Betalingen en facturen</strong> van schilders verwerken. Dat is nodig voor onze afspraak en de belastingwet verplicht ons om facturen te bewaren.</li>
        <li><strong>Schilders controleren</strong> voordat ze opdrachten zien. Daar hebben we een goede reden voor: klanten moeten op onze schilders kunnen vertrouwen.</li>
        <li><strong>Het platform veilig en eerlijk houden.</strong> We zien wanneer er wordt ingelogd en wie contactgegevens bekijkt, zodat we misbruik van jouw gegevens ontdekken. Probeert iemand te vroeg contactgegevens te delen, dan weigeren we het bericht en leggen we dat vast. Ook hier hebben we een goede reden voor: de bescherming van onze gebruikers.</li>
        <li><strong>Een mail bij de start sturen.</strong> Dat doen we alleen met jouw toestemming. Je kunt die altijd intrekken met de afmeldlink in de bevestigingsmail, of door ons te mailen.</li>
      </ul>

      <h2>Wie ziet jouw gegevens?</h2>
      <ul>
        <li><strong>Schilders</strong> zien je klus, je foto&rsquo;s, je plaats en de eerste cijfers van je postcode. Je naam, telefoonnummer, e-mailadres en adresgegevens krijgt alleen een schilder die jij kiest en die daarna bevestigt.</li>
        <li><strong>Klanten</strong> zien van een schilder eerst alleen de plaats, het bericht, de prijsindicatie en de beoordeling. Na de bevestiging zien ze ook wie de schilder is.</li>
        <li><strong>Bedrijven die voor ons werken:</strong> Vercel (de website), Supabase (de database, in Ierland), Resend (e-mail) en Mollie (betalingen). Zij mogen je gegevens alleen gebruiken voor die dienst; Mollie heeft daarnaast eigen wettelijke plichten als betaalbedrijf.</li>
      </ul>
      <p>We verkopen je gegevens nooit.</p>

      <h2>Blijven je gegevens in Europa?</h2>
      <p>De database staat in Ierland. Vercel, Supabase en Resend zijn internationale bedrijven, dus het kan dat zij gegevens ook buiten de Europese Unie verwerken, bijvoorbeeld in de Verenigde Staten. Daarvoor gelden contracten met de standaardregels van de Europese Commissie, die je gegevens ook daar beschermen. Wil je die regels zien? Mail ons.</p>

      <h2>Hoe lang bewaren we ze?</h2>
      <ul>
        <li><strong>Je account:</strong> zolang je het hebt. Vraag je ons om het te verwijderen, dan doen we dat.</li>
        <li><strong>Klussen:</strong> tot 2 jaar na sluiting. Daarna verwijderen we de klus, de foto&rsquo;s en de reacties automatisch. Een klus die open blijft staan zonder activiteit, verwijderen we ook na 2 jaar. De beoordeling van de schilder blijft staan.</li>
        <li><strong>Facturen:</strong> 7 jaar, omdat de belastingwet dat verplicht.</li>
        <li><strong>Gegevens over inloggen en beveiliging:</strong> maximaal 1 jaar.</li>
        <li><strong>Je aanmelding voor de start:</strong> tot we je hebben gemaild dat we live zijn, of tot je je afmeldt.</li>
      </ul>

      <h2>Neemt de computer beslissingen over jou?</h2>
      <p>Eén: laat een schilder binnen 90 dagen drie keer een keuze van een klant verlopen, dan pauzeert het systeem zijn account automatisch 14 dagen. Niet mee eens? Mail ons, dan kijkt een mens ernaar.</p>

      <h2>Jouw rechten</h2>
      <p>Je mag je gegevens inzien, laten verbeteren, laten verwijderen of meenemen. Je mag ook vragen om het gebruik te beperken, of er bezwaar tegen maken. Mail naar {COMPANY.email}; je krijgt binnen een maand antwoord. We kunnen je vragen te laten zien dat jij het bent.</p>
      <p>Komen we er samen niet uit, dan kun je een klacht indienen bij de <a href="https://www.autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener">Autoriteit Persoonsgegevens</a>.</p>

      <h2>Cookies</h2>
      <p>We gebruiken alleen cookies die nodig zijn om in te loggen en de site te laten werken. Daar hoeven we geen toestemming voor te vragen. Gaan we later cookies gebruiken om te meten of te adverteren, dan vragen we je eerst om toestemming.</p>

      <h2>Wijzigingen</h2>
      <p>Verandert er iets belangrijks, dan passen we deze pagina aan en krijg je bericht als je een account hebt.</p>
    </LegalPage>
  );
}
