import Link from 'next/link';
import { getSession, homeFor } from '@/lib/session';
import { signOut } from '@/app/auth/actions';
import { Logo } from './Logo';
import { Icon } from './Icon';

const NAV = [
  ['/#hoe-werkt-het', 'Hoe het werkt'],
  ['/kosten', 'Prijzen'],
  ['/#zakelijk', 'Zakelijk'],
  ['/voor-schilders', 'Voor schilders'],
] as const;

export async function Header() {
  const { profile } = await getSession();
  return (
    <header className="header">
      <div className="container header-inner">
        <Logo tagline={false} ink="#0e2140" />
        <nav className="nav" aria-label="Hoofdmenu">
          {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="header-actions">
          {profile ? (
            <>
              <Link href={homeFor(profile.role)} className="btn btn-ghost btn-sm">
                <Icon name="user" size={16} /> <span className="hide-xs">{profile.full_name.split(' ')[0] || 'Mijn account'}</span>
              </Link>
              <form action={signOut}>
                <button className="btn btn-ghost btn-sm" type="submit" title="Uitloggen"><Icon name="logout" size={16} /><span className="hide-xs">Uitloggen</span></button>
              </form>
            </>
          ) : (
            <>
              <Link href="/inloggen" className="btn btn-navy btn-sm">Inloggen</Link>
            </>
          )}
          <details className="mobile-menu">
            <summary aria-label="Menu"><Icon name="menu" /></summary>
            <div className="mobile-menu-panel">
              {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
              {!profile && <Link href="/registreren">Account aanmaken</Link>}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
