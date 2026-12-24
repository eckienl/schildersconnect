import 'server-only';
import { db } from './supabase/admin';
import { photoPath } from './photos';

/**
 * Removes jobs two years after they closed, as the privacy statement promises: the job, its photos and all reactions.
 * What stays: invoices (they carry their own description, kept 7 years by law) and the painter's rating.
 * Photos go first; if that fails the job stays and is tried again the next day, so no photo is left behind.
 */
export async function removeOldJobs() {
  const client = db();
  const { data, error } = await client.rpc('jobs_to_remove', { p_limit: 100 });
  if (error) { console.error('[opruimen]', error.message); return 0; }
  let removed = 0;
  for (const job of (data ?? []) as { id: string; photos: string[] | null }[]) {
    const paths = (job.photos ?? []).filter(Boolean).map(photoPath);
    if (paths.length) {
      const { error: photoError } = await client.storage.from('job-photos').remove(paths);
      if (photoError) { console.error('[opruimen] foto’s', job.id, photoError.message); continue; }
    }
    const { error: jobError } = await client.from('jobs').delete().eq('id', job.id);
    if (jobError) console.error('[opruimen] klus', job.id, jobError.message);
    else removed++;
  }
  if (removed) await client.from('security_log').insert({ action: 'klussen_opgeruimd', detail: `${removed} ${removed === 1 ? 'klus' : 'klussen'} van meer dan 2 jaar geleden verwijderd` });
  return removed;
}
