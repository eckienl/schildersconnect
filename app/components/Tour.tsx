'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { markTourSeen } from './tourActions';

export type TourView = 'klant' | 'schilder' | 'admin';
type Step = { icon: string; title: string; text: string; href?: string; cta?: [string, string] };

const STEPS: Record<TourView, Step[]> = {
  klant: [
    { icon: 'house', title: 'Welkom bij SchildersConnect', text: 'Hier regel je alles rond je schilderklus. Een opdracht plaatsen en reacties ontvangen kost je niets. In een paar stappen laten we zien hoe het werkt.' },
    { icon: 'plus', title: 'Plaats je opdracht', text: 'Via “Nieuwe opdracht” beschrijf je wat er geschilderd moet worden, met de maten en eventueel foto’s. Schilders zien alleen je plaats, niet je naam, telefoon of adres.', href: '/klus-plaatsen' },
    { icon: 'inbox', title: 'Ontvang reacties', text: 'Gescreende schilders uit de buurt reageren met een bericht en een prijsindicatie. Je vindt ze onder “Ontvangen reacties” en we sturen je een mail bij elke nieuwe reactie.', href: '/account/reacties' },
    { icon: 'handshake', title: 'Kies je schilder', text: 'Kies de schilder die bij je past. Hij bevestigt binnen 48 uur en krijgt dan pas je contactgegevens. Daarna neemt hij contact op om langs te komen of een offerte te maken. Bevestigt hij niet op tijd, dan kies je een ander.' },
    { icon: 'shield', title: 'Klopt er iets niet?', text: 'Je kunt een opdracht altijd aanpassen of sluiten. Gedraagt een schilder zich niet netjes, meld het dan bij de opdracht. Wij kijken er dan naar.', cta: ['/klus-plaatsen', 'Plaats je eerste opdracht'] },
  ],
  schilder: [
    { icon: 'roller', title: 'Welkom, schilder', text: 'Hier vind je opdrachten uit jouw regio. Reageren is gratis. Je betaalt alleen als een klant jou kiest. In een paar stappen laten we zien hoe het werkt.' },
    { icon: 'building', title: 'Vul je bedrijfsprofiel in', text: 'Zet je KvK-nummer, verzekering en werkgebied in je bedrijfsprofiel. Wij controleren dat binnen 2 werkdagen. Daarna zie je de opdrachten.', href: '/schilder/aanmelden' },
    { icon: 'list', title: 'Reageer op opdrachten', text: 'Onder “Beschikbare opdrachten” zie je de klussen met omschrijving, m² en foto’s. Stuur een duidelijk bericht met een prijsindicatie; dat is wat de klant vergelijkt.', href: '/schilder/opdrachten' },
    { icon: 'coins', title: 'De klant kiest jou', text: 'De klant kiest één schilder tegelijk, dus je deelt de lead met niemand tegelijk. Je krijgt een mail. Bevestig binnen 48 uur onder “Betalingen” met iDEAL (€ 25 excl. btw). Direct daarna zie je naam, telefoon, e-mail en adres, en staat je factuur klaar.', href: '/schilder/betalingen' },
    { icon: 'shield', title: 'Klopt er iets niet?', text: 'Vermoed je een nepaanvraag of misbruik? Meld het bij de opdracht. Wij kijken ernaar en weren klanten die er misbruik van maken.', cta: ['/schilder/opdrachten', 'Bekijk de opdrachten'] },
  ],
  admin: [
    { icon: 'shield', title: 'Beheer', text: 'Hier houd je het platform op orde. Een korte rondleiding langs de tabbladen.' },
    { icon: 'user', title: 'Schilders controleren', text: 'Nieuwe schilders staan bovenaan. Controleer KvK en verzekering, en keur goed, vraag om aanvulling of wijs af. Ze krijgen automatisch een mail.', href: '/admin' },
    { icon: 'list', title: 'Klussen', text: 'Alle opdrachten op een rij. Verwijder opdrachten die niet kloppen of spam zijn.', href: '/admin?tab=klussen' },
    { icon: 'coins', title: 'Betalingen en leads', text: 'Volg de betalingen en de gekozen schilders. Bij een terechte klacht betaal je een lead terug; de creditfactuur wordt vanzelf gemaakt.', href: '/admin?tab=matches' },
    { icon: 'grid', title: 'Bekijk als klant of schilder', text: 'Met de balk bovenaan wissel je tussen de klant-, schilders- en beheeromgeving, zodat je alles zelf kunt testen.' },
  ],
};

export function Tour({ view, autoOpen }: { view: TourView; autoOpen: boolean }) {
  const steps = STEPS[view];
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => { if (autoOpen) setOpen(true); }, [autoOpen]);

  // Point at the matching menu item while a step is about it.
  useEffect(() => {
    document.querySelectorAll('.tour-hl').forEach((el) => el.classList.remove('tour-hl'));
    const href = open ? steps[i]?.href : undefined;
    const el = href ? document.querySelector(`.side-menu a[href="${href}"]`) : null;
    document.body.classList.toggle('tour-focus', !!el);
    if (!el) return;
    el.closest('details')?.setAttribute('open', '');
    el.classList.add('tour-hl');
    el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    return () => document.body.classList.remove('tour-focus');
  }, [open, i, steps]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setI((n) => Math.min(n + 1, steps.length - 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(n - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function close() {
    setOpen(false);
    setI(0);
    markTourSeen(view).catch(() => {});
  }

  const step = steps[i];
  const last = i === steps.length - 1;

  return (
    <>
      <button type="button" className="tour-replay" onClick={() => { setI(0); setOpen(true); }}>
        <Icon name="help" size={18} /> Uitleg bekijken
      </button>
      {open && (
        <div className="tour-backdrop" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
            <div className="tour-top">
              <span className="tour-count">Stap {i + 1} van {steps.length}</span>
              <button type="button" className="tour-skip" onClick={close}>Overslaan</button>
            </div>
            <span className="tour-icon"><Icon name={step.icon} size={26} /></span>
            <h2 id="tour-title">{step.title}</h2>
            <p>{step.text}</p>
            <div className="tour-dots" aria-hidden="true">
              {steps.map((_, n) => <span key={n} className={n === i ? 'on' : ''} />)}
            </div>
            <div className="tour-nav">
              {i > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setI(i - 1)}>Vorige</button> : <span />}
              {last ? (
                step.cta ? (
                  <Link href={step.cta[0]} className="btn" onClick={close}>{step.cta[1]}</Link>
                ) : (
                  <button type="button" className="btn" onClick={close}>Klaar</button>
                )
              ) : (
                <button type="button" className="btn" onClick={() => setI(i + 1)} autoFocus>Volgende</button>
              )}
            </div>
            {last && step.cta && <button type="button" className="tour-later" onClick={close}>Later</button>}
          </div>
        </div>
      )}
    </>
  );
}
