'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Shows the sticky phone button only once the page's own main button has scrolled out of view. */
export function MobileCtaWatcher() {
  const path = usePathname();
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.mobile-cta');
    if (!bar) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('main .search-go, main .h-hero .btn, main .c-hero .btn, main .hero .btn'));
    if (!targets.length) { bar.classList.add('show'); return; }
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      bar.classList.toggle('show', seen.size === 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [path]);
  return null;
}
