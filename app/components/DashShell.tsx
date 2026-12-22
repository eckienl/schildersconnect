import Link from 'next/link';
import { Icon } from './Icon';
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
          <nav className="side-menu">
            {menu.map((m) => (
              <Link key={m.href} href={m.href} className={active === m.href ? 'active' : ''}>
                <Icon name={m.icon} size={18} />
                <span>{m.label}</span>
                {m.badge !== undefined && m.badge !== 0 && <span className={`side-badge ${m.badgeTone === 'green' ? 'green' : ''}`}>{m.badge}</span>}
              </Link>
            ))}
          </nav>
          <Tour view={view} autoOpen={firstVisit} />
        </aside>
        <div className="dash-main">
          {alerts.length > 0 && (
            <div className="dash-alerts" role="status">
              {alerts.map((a) => (
                <div key={a.href} className={`dash-alert dash-alert-${a.tone}`}>
                  <span className="tape dash-alert-tape">{a.title}</span>
                  <p>{a.text}</p>
                  <Link href={a.href} className={a.tone === 'orange' ? 'btn' : 'btn btn-light'}>{a.action}</Link>
                </div>
              ))}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
