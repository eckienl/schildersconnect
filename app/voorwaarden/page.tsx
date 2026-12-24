import { COMPANY } from '@/lib/site';
import { PAY_WINDOW_HOURS, leadPriceText } from '@/lib/config';
import { LegalPage } from '../components/LegalPage';

export const metadata = { title: 'Algemene voorwaarden – SchildersConnect' };

export default function Page() {
  return (
    <LegalPage title="Algemene voorwaarden" updated="concept december 2026">
      <div className="alert alert-warn" style={{ marginBottom: 20 }}>
        Concepttekst. Laat deze voorwaarden nakijken door een jurist voordat het platform officieel live gaat.
      </div>
      <h2>1. Wie we zijn en wat we doen</h2>
      <p>
        SchildersConnect ({COMPANY.name}, KvK {COMPANY.kvk}) is een online platform dat opdrachtgevers (particulieren en
        bedrijven) in contact brengt met schilders. SchildersConnect is bemiddelaar en voert zelf geen schilderwerk uit. De
        overeenkomst over het werk komt rechtstreeks tot stand tussen opdrachtgever en schilder.
      </p>
      <h2>2. Voor opdrachtgevers</h2>
      <ol>
        <li>Een opdracht plaatsen en reacties ontvangen is gratis en vrijblijvend.</li>
        <li>Je geeft de opdracht naar waarheid op, inclusief een realistisch budget of richtprijs.</li>
        <li>Je contactgegevens worden alleen gedeeld met de schilders die jij kiest, maximaal drie per opdracht. Je mag ze tegelijk kiezen om offertes te vergelijken. Bevestigt een schilder niet binnen 48 uur, dan vervalt die keuze en kun je een andere schilder kiezen. Heb je drie schilders gekozen, dan sluit je opdracht voor nieuwe reacties.</li>
        <li>SchildersConnect garandeert niet dat er schilders reageren, dat een schilder de opdracht aanneemt of uitvoert, of de kwaliteit van het werk.</li>
        <li>Je kunt je opdracht aanpassen zolang hij open staat. Nadat een schilder heeft bevestigd, ligt het budget vast.</li>
      </ol>
      <h2>3. Voor schilders</h2>
      <ol>
        <li>Na aanmelding controleert SchildersConnect je gegevens (onder meer KvK, verzekering en portfolio). Wijzen we een aanmelding af, dan laten we je weten waarom.</li>
        <li>Reageren op opdrachten is gratis. Kiest een opdrachtgever jou, dan is dat een <strong>lead</strong>. Je bevestigt de lead door binnen {PAY_WINDOW_HOURS} uur {leadPriceText()} te betalen via iDEAL; daarna krijgen jullie elkaars contactgegevens. Bevestig je niet op tijd, dan vervalt de keuze zonder kosten.</li>
        <li>Een lead is contact met een opdrachtgever die jou koos en <strong>geen gegarandeerde opdracht</strong>. Een betaalde lead wordt <strong>niet terugbetaald</strong>, ook niet als de opdracht niet aan jou wordt gegund, als de opdrachtgever daarna een andere schilder kiest, of als je de opdrachtgever niet bereikt. <strong>Uitzondering:</strong> gaat het mis door een fout van SchildersConnect, bijvoorbeeld omdat je na betaling de contactgegevens niet krijgt, dan herstellen we de fout of betalen we de leadprijs terug (zie artikel 11). Een opdrachtgever kiest per opdracht maximaal drie schilders, ook tegelijk, zodat hij offertes kan vergelijken; jij kunt dus een van hooguit drie gekozen schilders zijn. Bevestig je een keuze niet binnen 48 uur, dan vervalt die. Laat je binnen 90 dagen drie keuzes verlopen, dan kun je 14 dagen niet reageren op nieuwe opdrachten; daarna gaat je account vanzelf weer open. Je krijgt de reden per e-mail en kunt tegen de pauze bezwaar maken, zoals hieronder bij schorsen staat. Tot je de lead hebt betaald, ziet de opdrachtgever je niet bij naam; noem je naam, bedrijfsnaam of website daarom niet in je reactie.</li>
        <li>Vermoed je een nepaanvraag of misbruik, meld het dan via je dashboard. We gebruiken meldingen om opdrachtgevers die misbruik maken te weren. Een nepaanvraag of misbruik door een opdrachtgever geldt niet als fout van SchildersConnect en een melding geeft geen recht op terugbetaling; SchildersConnect kan alleen in uitzonderlijke gevallen, naar eigen inzicht, een bedrag crediteren.</li>
        <li>Je mag vóórdat een opdrachtgever jou kiest geen contactgegevens uitwisselen of contact buiten het platform om zoeken. Bij misbruik kan SchildersConnect je account blokkeren en de leadprijs alsnog in rekening brengen.</li>
        <li>Reacties op een opdracht ziet de opdrachtgever op volgorde van binnenkomst. SchildersConnect betaalt of rekent niets voor een hogere plek.</li>
        <li>
          Schorsen of pauzeren we je account, dan hoor je uiterlijk op dat moment waarom. Beëindigen we je account,
          dan melden we dat minstens 30 dagen vooraf met de reden, behalve bij een wettelijke verplichting, fraude of herhaalde
          overtreding van deze voorwaarden. Je kunt tegen een besluit bezwaar maken door te mailen naar {COMPANY.email}; we
          reageren binnen 14 dagen.
        </li>
        <li>Je bent zelf verantwoordelijk voor je offerte, de uitvoering van het werk, je verzekeringen en het naleven van wet- en regelgeving.</li>
      </ol>
      <h2>4. Prijs en betaling</h2>
      <ul>
        <li>Je betaalt per lead: {leadPriceText()}, voor elke opdracht hetzelfde. Er zijn geen andere kosten.</li>
        <li>Je betaalt per lead via iDEAL. Na betaling ontvang je direct een factuur. Alle genoemde prijzen zijn exclusief 21% btw, tenzij anders vermeld.</li>
        <li>SchildersConnect mag de prijs per lead aanpassen. Dat melden we minstens 15 dagen vooraf per e-mail. Een nieuwe prijs geldt alleen voor leads die na de ingangsdatum ontstaan.</li>
      </ul>
      <h2>5. Reviews</h2>
      <ul>
        <li><strong>Wie een review kan geven.</strong> Alleen een ingelogde opdrachtgever die de schilder via SchildersConnect heeft gekozen, en pas nadat de schilder de lead heeft betaald. Het systeem controleert dat automatisch. Per gekozen schilder kan een opdrachtgever één review geven.</li>
        <li><strong>Wat we niet controleren.</strong> We gaan niet na of het werk is uitgevoerd of hoe het resultaat is. Een review is de eigen ervaring van de opdrachtgever met de schilder.</li>
        <li><strong>Wat we tonen.</strong> We tonen positieve en negatieve reviews. De score is het gemiddelde van alle getoonde reviews van een schilder.</li>
        <li><strong>Wat niet mag.</strong> Reviews moeten eerlijk zijn. Een review kopen, ruilen of belonen mag niet. SchildersConnect mag reviews die in strijd zijn met deze regels of met de wet verwijderen, maar verwijdert een review niet omdat hij negatief is.</li>
      </ul>
      <h2>6. Je account</h2>
      <ul>
        <li>Je account is persoonlijk. Je houdt je inloggegevens geheim en bent verantwoordelijk voor wat er met je account gebeurt. Denk je dat iemand anders toegang heeft, meld het dan direct via {COMPANY.email}.</li>
        <li>Je kunt je account altijd laten verwijderen via {COMPANY.email}. Gegevens die we wettelijk moeten bewaren, zoals facturen, bewaren we zo lang als de wet vraagt.</li>
        <li>Opdrachtgevers die misbruik maken, bijvoorbeeld met nepaanvragen, spam of ongepast gedrag tegenover schilders, kunnen we de toegang tot het platform ontzeggen.</li>
      </ul>
      <h2>7. Wat je plaatst: foto’s en teksten</h2>
      <ul>
        <li>Wat je uploadt (foto’s, omschrijvingen, reacties, portfolio) blijft van jou. Je geeft SchildersConnect toestemming om het op het platform te tonen voor zover dat nodig is om opdrachtgevers en schilders met elkaar in contact te brengen. Die toestemming stopt als je de inhoud of je account verwijdert.</li>
        <li>Je plaatst alleen foto’s en teksten waarop je zelf de rechten hebt, en geen foto’s waarop mensen herkenbaar staan zonder hun toestemming.</li>
        <li>Het platform zelf, zoals de vormgeving, de teksten, het logo en de software, is van SchildersConnect.</li>
      </ul>
      <h2>8. Eerlijk gebruik van het platform</h2>
      <p>
        Het is niet toegestaan om gegevens van het platform automatisch te verzamelen (scrapen), het platform te overbelasten of
        te proberen beveiligingen te omzeilen, of het platform te gebruiken voor reclame die niets met de opdracht te maken heeft.
      </p>
      <h2>9. Beschikbaarheid en onderhoud</h2>
      <p>
        We doen ons best om het platform altijd bereikbaar te houden, maar kunnen dat niet garanderen. Voor onderhoud of
        updates kan het platform kort niet beschikbaar zijn; groter onderhoud kondigen we waar mogelijk vooraf aan. Valt een
        betaaltermijn van {PAY_WINDOW_HOURS} uur samen met een storing aan onze kant, dan verlengen we die termijn.
      </p>
      <h2>10. Overmacht</h2>
      <p>
        Kunnen we onze afspraken niet nakomen door iets waar we redelijkerwijs geen invloed op hebben, zoals een storing bij
        een hosting-, database- of betaalpartij, een stroom- of internetstoring of een cyberaanval, dan zijn we daarvoor niet
        aansprakelijk. We herstellen de dienst zo snel als we kunnen. Rechten die consumenten op grond van de wet hebben,
        blijven daarbij altijd gelden.
      </p>
      <h2>11. Aansprakelijkheid</h2>
      <ol>
        <li>
          <strong>Het schilderwerk.</strong> SchildersConnect brengt opdrachtgevers en schilders met elkaar in contact en is
          geen partij bij de afspraken over het werk. Voor de offerte, de prijs, de planning, de uitvoering, de kwaliteit en
          eventuele schade aan woning of spullen is de schilder verantwoordelijk. Daarvoor zijn wij niet aansprakelijk.
        </li>
        <li>
          <strong>Waar we wel voor instaan.</strong> We zijn aansprakelijk voor schade die ontstaat doordat wij zelf een fout
          maken in onze dienst, bijvoorbeeld als een schilder een lead betaalt en door een fout bij ons de contactgegevens niet
          krijgt, als gegevens door een fout bij ons bij de verkeerde persoon terechtkomen, of als een lead vervalt door een
          storing aan onze kant.
        </li>
        <li>
          <strong>Maximum voor schilders en zakelijke opdrachtgevers.</strong> Tegenover hen vergoeden we alleen directe schade:
          in de eerste plaats door de fout te herstellen, bijvoorbeeld door de contactgegevens alsnog te leveren of de betaalde
          leadprijs terug te betalen. Voor andere directe schade geldt een maximum van het bedrag dat in de twaalf maanden vóór
          de schade aan SchildersConnect is betaald, en nooit meer dan € 500 in totaal.
        </li>
        <li>
          <strong>Geen indirecte schade.</strong> Tegenover schilders en zakelijke opdrachtgevers vergoeden we geen indirecte
          schade, zoals gemiste opdrachten, gederfde omzet of winst, of reputatieschade.
        </li>
        <li>
          <strong>Consumenten.</strong> Tegenover particulieren beperken we onze aansprakelijkheid niet verder dan de wet toestaat.
        </li>
        <li>
          <strong>Uitzondering.</strong> De beperkingen hierboven gelden niet als de schade komt door opzet of bewuste
          roekeloosheid van SchildersConnect.
        </li>
        <li>
          <strong>Melden.</strong> Meld schade zo snel mogelijk, en uiterlijk binnen twaalf maanden nadat je hem ontdekte, via{' '}
          {COMPANY.email}, met een korte uitleg wat er gebeurde.
        </li>
      </ol>
      <h2>12. Links naar andere websites</h2>
      <p>Via het platform kun je op websites van anderen komen, zoals de betaalpagina van Mollie of de website van een schilder. Voor die websites gelden hun eigen voorwaarden; wij zijn niet verantwoordelijk voor hun inhoud.</p>
      <h2>13. Inhoud melden en verwijderen</h2>
      <p>
        Zie je een opdracht, reactie, foto of review die in strijd is met de wet of met deze voorwaarden? Meld het via{' '}
        {COMPANY.email} met een link en een korte uitleg. We bekijken elke melding. Verwijderen of beperken we iets, dan laten
        we de plaatser weten wat en waarom, en hoe hij bezwaar kan maken.
      </p>
      <h2>14. Wijzigingen</h2>
      <p>Wijzigingen in deze voorwaarden melden we minstens 15 dagen voordat ze ingaan, per e-mail en op deze pagina. Ga je niet akkoord, dan kun je je account voor die datum kosteloos opzeggen.</p>
      <h2>15. Klachten en geschillen</h2>
      <p>
        Heb je een klacht, mail die dan naar {COMPANY.email}, in het Nederlands of Engels. We reageren binnen 14 dagen. Komen we
        er samen niet uit, dan is Nederlands recht van toepassing en beslist de bevoegde rechter in het arrondissement waar
        SchildersConnect gevestigd is. Ben je consument, dan mag je binnen een maand nadat we je daarop hebben gewezen kiezen
        voor de rechter die volgens de wet bevoegd is. Is een deel van deze voorwaarden ongeldig, dan blijft de rest gewoon
        gelden.
      </p>
    </LegalPage>
  );
}
