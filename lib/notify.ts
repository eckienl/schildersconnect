import 'server-only';
import { db } from './supabase/admin';
import { sendMail } from './mail';
import { siteUrl } from './site';

/**
 * After a payment is confirmed. For a lead: the painter gets the customer's details, the customer hears that the
 * painter confirmed. For an old credit bundle: the painter hears the credits are on the account.
 */
export async function mailPaid(purchaseId: string) {
  const client = db();
  const { data } = await client
    .from('purchases')
    .select('kind, bundle, credits, invoice_number, response_id, painters(company_name, profiles(email, full_name, phone))')
    .eq('id', purchaseId)
    .maybeSingle();
  const p: any = data;
  if (!p) return;
  const site = await siteUrl();

  if (p.kind !== 'lead') {
    await sendMail(p.painters?.profiles?.email, `Betaling ontvangen: ${p.credits} credits`, 'Je credits staan klaar',
      `<p>We hebben je betaling voor de bundel ${p.bundle} ontvangen. Je factuur (${p.invoice_number ?? ''}) staat in je dashboard.</p>`,
      { label: 'Naar betalingen', url: `${site}/schilder/betalingen` });
    return;
  }

  const { data: r } = await client.from('responses').select('job_id, jobs(title, city, profiles(email, full_name))').eq('id', p.response_id).maybeSingle();
  const x: any = r;
  await sendMail(p.painters?.profiles?.email, `Contactgegevens voor "${x?.jobs?.title}"`, 'Betaling ontvangen: neem contact op met de klant',
    `<p>Je betaling is binnen (factuur ${p.invoice_number ?? ''}). De contactgegevens van de klant staan nu bij de opdracht. Neem snel contact op: klanten die binnen een dag gebeld worden, kiezen vaker voor jou.</p>`,
    { label: 'Bekijk contactgegevens', url: `${site}/schilder/klus/${x?.job_id}` });
  await sendMail(x?.jobs?.profiles?.email, `${p.painters?.company_name} neemt contact met je op`, 'De schilder heeft bevestigd',
    `<p>Hallo ${x?.jobs?.profiles?.full_name?.split(' ')[0] ?? ''},</p><p><strong>${p.painters?.company_name}</strong> heeft bevestigd en neemt contact met je op over "${x?.jobs?.title}". Je ziet zijn gegevens nu ook bij je opdracht.</p>`,
    { label: 'Bekijk je opdracht', url: `${site}/account/klus/${x?.job_id}` });
}
