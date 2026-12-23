import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';
import { startLeadPayment } from '@/lib/leads';

export const dynamic = 'force-dynamic';

/**
 * One click from anywhere (banner, payments list, e-mail) straight to iDEAL for a lead the customer chose.
 * Not logged in: log in first and come back here. Anything off: back to the job with an explanation.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const base = new URL(req.url).origin;
  const { profile, painter } = await getSession();
  if (!profile) return NextResponse.redirect(`${base}/inloggen?next=${encodeURIComponent(`/schilder/betaal/${id}`)}`);
  if (!painter || painter.status !== 'approved') return NextResponse.redirect(`${base}/schilder`);
  const { data: r } = await db().from('responses').select('id, status, job_id, jobs(title)').eq('id', id).eq('painter_id', painter.id).maybeSingle();
  if (!r) return NextResponse.redirect(`${base}/schilder/reacties?m=fout`);
  if (r.status === 'chosen') return NextResponse.redirect(`${base}/schilder/klus/${r.job_id}?m=al_betaald`);
  if (r.status !== 'awaiting_payment') return NextResponse.redirect(`${base}/schilder/klus/${r.job_id}?m=lead_verlopen`);
  const url = await startLeadPayment({ responseId: r.id, painterId: painter.id, company: painter.company_name, jobId: r.job_id, jobTitle: (r as any).jobs?.title ?? 'opdracht' });
  return NextResponse.redirect(url.startsWith('http') ? url : `${base}${url}`);
}
