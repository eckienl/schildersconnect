import Link from 'next/link';
import { placeName } from '@/lib/sanitize';
import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { painterMenu } from '@/lib/menus';
import { DashShell } from '@/app/components/DashShell';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const { painter } = await requireProfile('/schilder/reacties', 'schilder');
  if (!painter || painter.status !== 'approved') redirect('/schilder');
  const { data } = await db()
    .from('responses')
    .select('id, job_id, status, created_at, jobs(title, city, status)')
    .eq('painter_id', painter.id)
    .order('created_at', { ascending: false });

  return (
    <DashShell title="Schildersaccount" icon="roller" menu={await painterMenu(painter)} active="/schilder/reacties">
      <div className="dash-head"><h1>Mijn reacties</h1></div>
      {!data || data.length === 0 ? (
        <div className="empty">Je hebt nog niet gereageerd. <Link href="/schilder/opdrachten">Bekijk de beschikbare opdrachten</Link>.</div>
      ) : (
        <div className="list">
          {data.map((r: any) => (
            <Link key={r.id} href={`/schilder/klus/${r.job_id}`} className="item">
              <div>
                <h3>{r.jobs?.title}</h3>
                <div className="meta"><span>{placeName(r.jobs?.city)}</span><span>Gereageerd {new Date(r.created_at).toLocaleDateString('nl-NL')}</span></div>
              </div>
              {r.status === 'awaiting_payment' ? (
                <span className="badge badge-orange">De klant kiest jou: bevestig binnen 48 uur</span>
              ) : r.status === 'chosen' ? (
                <span className="badge badge-green">Contactgegevens beschikbaar</span>
              ) : r.status === 'refunded' ? (
                <span className="badge">Terugbetaald</span>
              ) : r.status === 'declined' ? (
                <span className="badge">De klant gaat verder met een ander</span>
              ) : r.status === 'expired' ? (
                <span className="badge">Niet op tijd bevestigd</span>
              ) : r.jobs?.status !== 'open' ? (
                <span className="badge">Opdracht gesloten</span>
              ) : (
                <span className="badge badge-yellow">Wacht op de klant, gratis tot hij jou kiest</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </DashShell>
  );
}
