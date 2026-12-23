import { Suspense } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';
import { SideNav } from './SideNav';
import { getSession } from '@/lib/session';
import { Tour, type TourView } from './Tour';
import { alertsFor } from '@/lib/alerts';

const VIEWS: [string, string, string][] = [
  ['/account', 'Klant', 'house'],
  ['/schilder', 'Schilder', 'roller'],
  ['/admin', 'Admin', 'shield'],
];

export type MenuItem = { href: string; label: string; icon: string; badge?: number | string; badgeTone?: 'orange' | 'green' };

export async function DashShell({
  title,
  icon,
  menu,
  active,
  children,
}: {
  title: string;
  icon: string;
  menu: MenuItem[];
  active: string;
  children: React.ReactNode;
}) {
  const { profile } = await getSession();
  const isAdmin = profile?.role === 'admin';
  const view: TourView = active.startsWith('/admin') ? 'admin' : active.startsWith('/schilder') ? 'schilder' : 'klant';
  const firstVisit = !!profile && !(profile.tours_seen ?? []).includes(view);
  const alerts = profile ? await alertsFor(view, profile.id) : [];
  const current = active.startsWith('/admin') ? '/admin' : active.startsWith('/schilder') ? '/schilder' : '/account';
  return (
    <div className="dash">
      {isAdmin && (
        <div className="view-switch">
          <div className="container view-switch-inner">
            <span>Bekijk als</span>
            <nav aria-label="Wissel van omgeving">
              {VIEWS.map(([href, label, icon]) => (
                <Link key={href} href={href} className={current === href ? 'on' : ''} aria-current={current === href ? 'page' : undefined}>
                  <Icon name={icon} size={16} />{label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
      <div className="container dash-grid">
        <aside className="side">
          <div className="side-head">
            <span className="side-icon"><Icon name={icon} size={20} /></span>
            <span>{title}</span>
          </div>
          <SideNav
            current={menu.find((m) => m.href === active)?.label ?? title}
            currentIcon={menu.find((m) => m.href === active)?.icon ?? icon}
            alerts={menu.filter((m) => m.href !== active && typeof m.badge === 'number').reduce((n, m) => n + Number(m.badge || 0), 0)}
          >
          <nav className="side-menu">
            {menu.map((m) => (
              <Link key={m.href} href={m.href} className={active === m.href ? 'active' : ''}>
                <Icon name={m.icon} size={18} />
                <span>{m.label}</span>
                {m.badge !== undefined && m.badge !== 0 && <span className={`side-badge ${m.badgeTone === 'green' ? 'green' : ''}`}>{m.badge}</span>}
              </Link>
            ))}
          </nav>
          </SideNav>
          <Suspense fallback={null}><Tour view={view} autoOpen={firstVisit} /></Suspense>
        </aside>
        <div className="dash-main">
          {alerts.map((a) => (
            <section key={a.title} className={`dash-alert dash-alert-${a.tone}`} role="status" aria-label={a.title}>
              <span className="tape dash-alert-tape">{a.title}</span>
              <p>{a.text}</p>
              <ul className="dash-alert-list">
                {a.items.map((it) => (
                  <li key={it.href}>
                    <span className="dash-alert-what"><strong>{it.label}</strong><span>{it.detail}</span></span>
                    {it.href.startsWith('/schilder/betaal/') ? (
                      // A plain link: the browser must not prefetch the step that starts a payment.
                      <a href={it.href} className="btn btn-sm">{it.action}</a>
                    ) : (
                      <Link href={it.href} className={a.tone === 'orange' ? 'btn btn-sm' : 'btn btn-light btn-sm'}>{it.action}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {children}
        </div>
      </div>
    </div>
  );
}
