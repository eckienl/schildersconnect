'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Icon } from './Icon';
import { markTourSeen } from './tourActions';

export type TourView = 'klant' | 'schilder' | 'admin';
/** href: the screen this step is about (the tour opens it); target: the part of that screen to point at. */
type Step = { icon: string; title: string; text: string; href?: string; target?: string; cta?: [string, string] };

const STEPS: Record<TourView, Step[]> = {
  klant: [
    { icon: 'house', title: 'Welkom bij SchildersConnect', href: '/account', target: '.dash-head', text: 'Hier regel je alles rond je schilderklus. Een opdracht plaatsen en reacties ontvangen kost je niets. In een paar stappen laten we zien hoe het werkt.' },
    { icon: 'plus', title: 'Plaats je opdracht', href: '/account', target: '.dash-head .btn', text: 'Via “Nieuwe opdracht” beschrijf je wat er geschilderd moet worden, met de maten en eventueel foto’s. Schilders zien alleen je plaats, niet je naam, telefoon of adres.', href: '/klus-plaatsen' },
    { icon: 'inbox', title: 'Ontvang reacties', text: 'Gescreende schilders uit de buurt reageren met een bericht en een prijsindicatie. Je vindt ze onder “Ontvangen reacties” en we sturen je een mail bij elke nieuwe reactie.', href: '/account/reacties', target: '.dash-main' },
    { icon: 'handshake', title: 'Kies je schilder', text: 'Kies de schilder die bij je past. Hij bevestigt binnen 48 uur en krijgt dan pas je contactgegevens. Daarna neemt hij contact op om langs te komen of een offerte te maken. Bevestigt hij niet op tijd, dan kies je een ander.' },
    { icon: 'shield', title: 'Klopt er iets niet?', text: 'Je kunt een opdracht altijd aanpassen of sluiten. Gedraagt een schilder zich niet netjes, meld het dan bij de opdracht. Wij kijken er dan naar.', cta: ['/klus-plaatsen', 'Plaats je eerste opdracht'] },
  ],
  schilder: [
    { icon: 'roller', title: 'Welkom, schilder', href: '/schilder', target: '.dash-head', text: 'Hier vind je opdrachten uit jouw regio. Reageren is gratis. Je betaalt alleen als een klant jou kiest. In een paar stappen laten we zien hoe het werkt.' },
    { icon: 'building', title: 'Vul je bedrijfsprofiel in', text: 'Zet je KvK-nummer, verzekering en werkgebied in je bedrijfsprofiel. Wij controleren dat binnen 2 werkdagen. Daarna zie je de opdrachten.', href: '/schilder/aanmelden', target: '.dash-main form' },
    { icon: 'list', title: 'Reageer op opdrachten', text: 'Onder “Beschikbare opdrachten” zie je de klussen met omschrijving, m² en foto’s. Stuur een duidelijk bericht met een prijsindicatie; dat is wat de klant vergelijkt.', href: '/schilder/opdrachten', target: '.job-filters' },
    { icon: 'coins', title: 'De klant kiest jou', text: 'De klant kiest één schilder tegelijk, dus je deelt de lead met niemand tegelijk. Je krijgt een mail. Bevestig binnen 48 uur onder “Betalingen” met iDEAL (€ 25 excl. btw). Direct daarna zie je naam, telefoon, e-mail en adres, en staat je factuur klaar.', href: '/schilder/betalingen', target: '.dash-main' },
    { icon: 'shield', title: 'Klopt er iets niet?', text: 'Vermoed je een nepaanvraag of misbruik? Meld het bij de opdracht. Wij kijken ernaar en weren klanten die er misbruik van maken.', cta: ['/schilder/opdrachten', 'Bekijk de opdrachten'] },
  ],
  admin: [
    { icon: 'shield', title: 'Beheer', href: '/admin', target: '.dash-head', text: 'Hier houd je het platform op orde. Een korte rondleiding langs de tabbladen.' },
    { icon: 'user', title: 'Schilders controleren', text: 'Nieuwe schilders staan bovenaan. Controleer KvK en verzekering, en keur goed, vraag om aanvulling of wijs af. Ze krijgen automatisch een mail.', href: '/admin', target: '.table-wrap' },
    { icon: 'list', title: 'Klussen', text: 'Alle opdrachten op een rij. Verwijder opdrachten die niet kloppen of spam zijn.', href: '/admin?tab=klussen', target: '.table-wrap' },
    { icon: 'coins', title: 'Betalingen en leads', text: 'Volg de betalingen en de gekozen schilders. Bij een terechte klacht betaal je een lead terug; de creditfactuur wordt vanzelf gemaakt.', href: '/admin?tab=matches', target: '.table-wrap' },
    { icon: 'grid', title: 'Bekijk als klant of schilder', text: 'Met de balk bovenaan wissel je tussen de klant-, schilders- en beheeromgeving, zodat je alles zelf kunt testen.', target: '.view-switch nav' },
  ],
};

const KEY = (v: TourView) => `sc-tour-${v}`;

export function Tour({ view, autoOpen }: { view: TourView; autoOpen: boolean }) {
  const steps = STEPS[view];
  const router = useRouter();
  const path = usePathname();
  const query = useSearchParams();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [hole, setHole] = useState<DOMRect | null>(null);
  const [mounted, setMounted] = useState(false);

  // A tour in progress survives the move to the next screen.
  useEffect(() => {
    setMounted(true);
    let saved: string | null = null;
    try { saved = sessionStorage.getItem(KEY(view)); } catch {}
    if (saved !== null) { setI(Math.min(Number(saved) || 0, steps.length - 1)); setOpen(true); }
    else if (autoOpen) setOpen(true);
  }, [autoOpen, view, steps.length]);

  useEffect(() => {
    try { if (open) sessionStorage.setItem(KEY(view), String(i)); else sessionStorage.removeItem(KEY(view)); } catch {}
  }, [open, i, view]);

  const here = path + (query.toString() ? `?${query.toString()}` : '');
  const step = steps[i];

  // Open the screen the step is about.
  useEffect(() => {
    if (open && step?.href && step.href !== here) router.push(step.href);
  }, [open, step, here, router]);

  // Point at the menu item and the part of the screen the step is about.
  useEffect(() => {
    document.querySelectorAll('.tour-hl').forEach((el) => el.classList.remove('tour-hl'));
    setHole(null);
    if (!open || !step || (step.href && step.href !== here)) return;
    const menu = step.href ? document.querySelector(`.side-menu a[href="${step.href}"]`) : null;
    if (menu) { menu.closest('details')?.setAttribute('open', ''); menu.classList.add('tour-hl'); }
    const target = step.target ? document.querySelector<HTMLElement>(step.target) : null;
    if (!target) return;
    target.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const update = () => setHole(target.getBoundingClientRect());
    const t = window.setTimeout(update, 350);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.clearTimeout(t); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [open, step, here]);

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
    document.querySelectorAll('.tour-hl').forEach((el) => el.classList.remove('tour-hl'));
    markTourSeen(view).catch(() => {});
  }

  const last = i === steps.length - 1;
  const pad = 10;

  const layer = open && step ? (
    <div className={hole ? 'tour-layer has-hole' : 'tour-layer'}>
      {hole ? (
        <div className="tour-hole" style={{ top: hole.top - pad, left: hole.left - pad, width: hole.width + pad * 2, height: hole.height + pad * 2 }} />
      ) : (
        <div className="tour-dim" />
      )}
      <div className="tour-catch" onClick={close} />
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
  ) : null;

  return (
    <>
      <button type="button" className="tour-replay" onClick={() => { setI(0); setOpen(true); }}>
        <Icon name="help" size={18} /> Uitleg bekijken
      </button>
      {mounted && layer ? createPortal(layer, document.body) : null}
    </>
  );
}
