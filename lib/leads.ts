import 'server-only';
import { db } from './supabase/admin';
import { LEAD_PRICE_CENTS, VAT } from './config';
import { MOLLIE_ENABLED, createPayment } from './mollie';
import { ADMIN_EMAIL, sendMail } from './mail';
import { siteUrl } from './site';

/** Lets choices that were not paid within PAY_WINDOW_HOURS lapse. Cheap; called when lead pages load. */
export async function expireUnpaidLeads() {
  await db().rpc('expire_unpaid_leads').then(() => null, () => null);
}

/**
 * Starts the payment for a lead the customer chose. Returns the URL to send the painter to:
 * Mollie's checkout, or (without Mollie) back to the job with a message that we send a payment request.
 */
export async function startLeadPayment(opts: { responseId: string; painterId: string; company: string; jobId: string; jobTitle: string }) {
  const client = db();
  const site = await siteUrl();
  const back = `${site}/schilder/klus/${opts.jobId}`;

  // Re-use an open payment for this lead, so paying twice is not possible.
  const { data: existing } = await client.from('purchases').select('id, status').eq('response_id', opts.responseId).eq('kind', 'lead').in('status', ['open', 'paid']).maybeSingle();
  if (existing?.status === 'paid') return `${back}?m=al_betaald`;

  let purchaseId = existing?.id as string | undefined;
  if (!purchaseId) {
    const { data, error } = await client
      .from('purchases')
      .insert({ painter_id: opts.painterId, kind: 'lead', response_id: opts.responseId, bundle: 'Lead', price_eur: LEAD_PRICE_CENTS, credits: 0, method: MOLLIE_ENABLED ? 'ideal' : 'handmatig' })
      .select('id')
      .single();
    if (error || !data) return `${back}?m=betaling_fout`;
    purchaseId = data.id;
  }

  if (!MOLLIE_ENABLED) {
    await sendMail(ADMIN_EMAIL, `Lead te betalen door ${opts.company}`, 'Stuur een betaalverzoek',
      `<p>${opts.company} is gekozen voor "${opts.jobTitle}" en wil de lead betalen. Stuur een betaalverzoek en bevestig de betaling in beheer.</p>`,
      { label: 'Naar betalingen', url: `${site}/admin?tab=aankopen` });
    return `${back}?m=betaalverzoek_volgt`;
  }

  try {
    const payment = await createPayment({
      amountCents: Math.round(LEAD_PRICE_CENTS * (1 + VAT)),
      description: `SchildersConnect lead: ${opts.jobTitle}`.slice(0, 120),
      redirectUrl: `${back}?betaling=${purchaseId}`,
      webhookUrl: `${site}/api/mollie/webhook`,
      purchaseId: purchaseId!,
    });
    await client.from('purchases').update({ mollie_payment_id: payment.id, status: 'open' }).eq('id', purchaseId);
    return payment._links.checkout?.href ?? `${back}?m=betaling_fout`;
  } catch (e) {
    console.error('[lead payment]', e);
    return `${back}?m=betaling_fout`;
  }
}

/** Jobs where the customer has already chosen a painter (waiting for payment or paid). One painter per job. */
export async function takenJobIds(): Promise<Set<string>> {
  const { data } = await db().from('responses').select('job_id').in('status', ['awaiting_payment', 'chosen']);
  return new Set((data ?? []).map((r: any) => r.job_id));
}
