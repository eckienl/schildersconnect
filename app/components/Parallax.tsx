'use client';

import { useEffect, useRef } from 'react';

/**
 * Leans its content a few pixels toward the cursor, easing in and settling (no snapping).
 * Off on touch screens and for people who ask for less motion.
 */
export function Parallax({ children, strength = 10, className = '' }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, last = performance.now();
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * 2 * strength;
      ty = (e.clientY / innerHeight - 0.5) * 2 * strength;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      const k = 1 - Math.exp(-4 * dt);
      x += (tx - x) * k; y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('pointermove', onMove);
    return () => { removeEventListener('pointermove', onMove); if (raf) cancelAnimationFrame(raf); };
  }, [strength]);
  return <div ref={ref} className={className} style={{ willChange: 'transform' }}>{children}</div>;
}
