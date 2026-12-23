import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/session';
import { db } from '@/lib/supabase/admin';
import { customerMenu } from '@/lib/menus';
import { placeName } from '@/lib/sanitize';
import { DashShell } from '@/app/components/DashShell';
import { Flash } from '@/app/components/Flash';
import { ReviewForm } from './ReviewForm';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

/** Only the customer who chose and was contacted by this painter can review him, once. */
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const { id } = await params;
  const { m } = await searchParams;
  const { profile } = await requireProfile(`/account/beoordelen/${id}`, 'particulier');
  const { data: r } = await db().from('responses').select('id, status, job_id, painters(company_name, city), jobs(title, customer_id)').eq('id', id).maybeSingle();
  const x: any = r;
  if (!x || x.status !== 'chosen' || x.jobs?.customer_id !== profile.id) notFound();
  const { data: existing } = await db().from('reviews').select('rating, body').eq('response_id', id).maybeSingle();
  return (
    <DashShell title="Mijn account" icon="user" menu={await customerMenu(profile)} active="/account">
      <div className="dash-head"><div><div className="muted small">{x.jobs?.title}</div><h1>Hoe was {x.painters?.company_name}?</h1></div></div>
      <div className="stack" style={{ maxWidth: 640 }}>
        <Flash code={m} />
        {existing ? (
          <div className="card"><p style={{ margin: 0 }}>Bedankt! Je gaf {existing.rating} van de 5 sterren. Je beoordeling helpt andere klanten kiezen.</p></div>
        ) : (
          <div className="card">
            <p className="muted" style={{ marginTop: 0 }}>Je beoordeling verschijnt bij {x.painters?.company_name} uit {placeName(x.painters?.city)}. Eerlijk en kort is het meest waard: hoe was het contact, de afspraak en het resultaat?</p>
            <ReviewForm responseId={id} />
          </div>
        )}
      </div>
    </DashShell>
  );
}
