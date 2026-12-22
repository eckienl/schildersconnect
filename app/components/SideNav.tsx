'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Icon } from './Icon';

/** Dashboard menu. Desktop: always open. Phone: one row with the current page that opens the full list. */
export function SideNav({ current, currentIcon, alerts, children }: { current: string; currentIcon: string; alerts: number; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const mq = window.matchMedia('(min-width: 901px)');
    const sync = () => { d.open = mq.matches; };
    sync();
    d.classList.add('ready');
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (ref.current && !window.matchMedia('(min-width: 901px)').matches) ref.current.open = false;
  }, [path]);
  return (
    <details ref={ref} className="side-details" open>
      <summary className="side-summary">
        <Icon name={currentIcon as any} size={18} />
        <span className="side-summary-label">{current}</span>
        {alerts > 0 && <span className="side-badge" aria-label={`${alerts} meldingen`}>{alerts}</span>}
        <span className="side-summary-more">Menu</span>
        <span className="side-summary-chev" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
