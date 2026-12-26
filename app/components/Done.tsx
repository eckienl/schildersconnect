'use client';
import { useEffect, useState } from 'react';

/**
 * Short "it worked" moment on top of the page, like in the promo film. It leaves by itself (plain CSS, so also without
 * JavaScript) and a tap skips it. The page underneath carries the real message, so this is hidden from screen readers.
 * `param` is taken out of the address, so a refresh does not play it again.
 */
export function Done({ lines, small = false, param }: { lines: string[]; small?: boolean; param: string }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has(param)) {
      url.searchParams.delete(param);
      window.history.replaceState(null, '', url);
    }
  }, [param]);
  if (gone) return null;
  return (
    <div className={`done-pop${small ? ' done-pop-small' : ''}`} aria-hidden="true" onClick={() => setGone(true)}>
      <div className="done-pop-in">
        <svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="75" /><path d="M43 77l22 22 43-46" pathLength={1} /></svg>
        <p>{lines.map((l) => <span key={l}>{l}</span>)}</p>
      </div>
    </div>
  );
}
