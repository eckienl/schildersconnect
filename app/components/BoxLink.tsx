import Link from 'next/link';
import { Icon } from './Icon';

/** The signature action: a square accent block with an arrow, and the label beside it. */
export function BoxLink({ href, children, tone = 'dark' }: { href: string; children: React.ReactNode; tone?: 'dark' | 'light' }) {
  return (
    <Link href={href} className={`box-link box-link-${tone}`}>
      <span className="box-link-sq" aria-hidden="true"><Icon name="arrow" size={22} /></span>
      <span className="box-link-label">{children}</span>
    </Link>
  );
}
