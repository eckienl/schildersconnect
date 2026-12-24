const MESSAGES: Record<string, { type: 'error' | 'success' | 'info'; text: string }> = {
  // generic
  site_open: { type: 'success', text: 'De site gaat open. Binnen een minuut ziet iedereen de hele site.' },
  site_dicht: { type: 'success', text: 'De site gaat dicht. Binnen een minuut zien bezoekers alleen de pagina “binnenkort”.' },
  voorproef: { type: 'success', text: 'Deze browser kan 30 dagen de hele site zien, ook als je bent uitgelogd. Log uit om te testen als bezoeker.' },
  opgeslagen: { type: 'success', text: 'Opgeslagen.' },
  fout: { type: 'error', text: 'Er ging iets mis. Probeer het opnieuw.' },
  // customer
  klus_geplaatst: { type: 'success', text: 'Je opdracht staat online. Gescreende schilders uit de buurt kunnen nu reageren. Je ziet hun reacties hier en we mailen je bij elke nieuwe reactie.' },
  ok: { type: 'success', text: 'Gelukt!' },
  gekozen: { type: 'success', text: 'Gekozen! We laten de schilder het weten. Zodra hij bevestigt (binnen 48 uur) zien jullie elkaars contactgegevens en krijg je een mail.' },
  niet_beschikbaar: { type: 'error', text: 'Deze schilder is niet meer beschikbaar voor deze klus.' },
  al_gekozen: { type: 'info', text: 'Deze schilder had je al gekozen.' },
  maximum_bereikt: { type: 'error', text: 'Je hebt voor deze klus al drie schilders gekozen. Meer kan niet; plaats gerust een nieuwe klus.' },
  beoordeeld: { type: 'success', text: 'Bedankt voor je beoordeling!' },
  afgewezen: { type: 'success', text: 'Reactie afgewezen. De schilder krijgt een nette mail en er is weer plek voor een andere reactie.' },
  niet_afwijsbaar: { type: 'error', text: 'Deze reactie kun je nu niet afwijzen. Heb je deze schilder gekozen, wacht dan tot hij bevestigt of tot de 48 uur voorbij zijn.' },
  al_afgewezen: { type: 'info', text: 'Deze reactie had je al afgewezen.' },
  verwijderd: { type: 'success', text: 'Opdracht verwijderd uit je overzicht.' },
  verwijderen_wacht: { type: 'error', text: 'Je gekozen schilder is nog aan het bevestigen. Verwijderen kan zodra hij bevestigd heeft of de 48 uur voorbij zijn.' },
  wacht_op_bevestiging: { type: 'info', text: 'Je gekozen schilder moet eerst bevestigen. Bevestigt hij niet binnen 48 uur, dan kun je een andere kiezen.' },
  al_vergeven: { type: 'error', text: 'De klant heeft voor deze klus al drie schilders gekozen. Reageren kan niet meer.' },
  klus_gesloten: { type: 'error', text: 'Deze klus is gesloten.' },
  weeklimiet_schilder: { type: 'error', text: 'Deze schilder heeft zijn weeklimiet bereikt. Kies een andere schilder of probeer het later opnieuw.' },
  gesloten: { type: 'success', text: 'De klus is gesloten. Er kunnen geen nieuwe reacties meer komen.' },
  // painter
  aangemeld: { type: 'success', text: 'Bedankt! Je aanmelding is in behandeling. We controleren je gegevens, meestal binnen 2 werkdagen.' },
  gereageerd: { type: 'success', text: 'Je reactie is verstuurd. Je betaalt pas als de klant jou kiest. Een lead is contact met de klant, geen gegarandeerde opdracht.' },
  gepauzeerd: { type: 'error', text: 'Je account staat tijdelijk op pauze, omdat je drie keer een keuze van een klant hebt laten verlopen. Je kunt weer reageren zodra de pauze voorbij is.' },
  vol: { type: 'error', text: 'Deze klus is vol: de klant heeft drie schilders gekozen of er staan al acht reacties. Reageren kan niet meer.' },
  al_gereageerd: { type: 'info', text: 'Je hebt al op deze klus gereageerd.' },
  betaalverzoek_volgt: { type: 'success', text: 'Bedankt! Je ontvangt een betaalverzoek. Zodra we de betaling hebben, zie je hier de contactgegevens.' },
  lead_betaald: { type: 'success', text: 'Betaling ontvangen! Hieronder staan de contactgegevens van de klant. Je factuur staat bij Betalingen.' },
  al_betaald: { type: 'info', text: 'Deze lead is al betaald; de contactgegevens staan hieronder.' },
  lead_verlopen: { type: 'error', text: 'Deze keuze is verlopen of niet meer beschikbaar.' },
  betaling_wacht: { type: 'info', text: 'We wachten nog op de bevestiging van je betaling. Ververs deze pagina over een paar seconden.' },
  // demo
  demo_reset: { type: 'success', text: 'De demodata is teruggezet naar het begin.' },
  demo_fout: { type: 'error', text: 'Inloggen op het demo-account lukte niet. Probeer het opnieuw.' },
  bijgewerkt: { type: 'success', text: 'Je aanvraag is bijgewerkt.' },
  betaling_fout: { type: 'error', text: 'De betaling kon niet worden gestart. Probeer het opnieuw of neem contact met ons op.' },
  betaald_ideal: { type: 'success', text: 'Betaling ontvangen! Je factuur staat bij Betalingen.' },
  betaling_mislukt: { type: 'error', text: 'De betaling is geannuleerd of mislukt. Er is niets afgeschreven.' },
  gemeld: { type: 'success', text: 'Je melding is ontvangen. We beoordelen hem binnen 2 werkdagen en laten je weten of we het bedrag terugstorten.' },
  // admin
  goedgekeurd: { type: 'success', text: 'Schilder goedgekeurd. Hij heeft een mail gekregen en kan nu reageren.' },
  teruggeboekt: { type: 'success', text: 'Lead terugbetaald en creditnota gemaakt. De schilder heeft een mail gekregen.' },
  terugbetaling_mislukt: { type: 'error', text: 'Mollie kon het bedrag niet terugstorten. Er is niets veranderd; probeer het opnieuw of stort handmatig terug.' },
  betaald: { type: 'success', text: 'Betaling bevestigd. Bij een lead zijn de contactgegevens nu gedeeld.' },
};

export function Flash({ code }: { code?: string }) {
  if (!code) return null;
  const m = MESSAGES[code] ?? { type: 'error' as const, text: code };
  return <div className={`alert alert-${m.type}`} role="status">{m.text}</div>;
}
