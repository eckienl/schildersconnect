import Link from 'next/link';

/** A slow band of job types that runs across the page, like a broadcast ticker. Each item links to its price guide. */
export function Ticker({ items }: { items: { label: string; href: string }[] }) {
  const row = (hidden: boolean) => (
    <ul className="ticker-row" aria-hidden={hidden || undefined}>
      {items.map((it) => (
        <li key={it.label}>
          <Link href={it.href} tabIndex={hidden ? -1 : undefined}>{it.label}</Link>
          <svg className="ticker-mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="14" height="6" rx="3" /><path d="M17 8h3v5h-8v3" fill="none" strokeWidth="2.2" /><rect x="10.5" y="15.5" width="3" height="6" rx="1.2" /></svg>
        </li>
      ))}
    </ul>
  );
  return <div className="ticker">{row(false)}{row(true)}</div>;
}
