import 'server-only';
import { db } from './supabase/admin';

const BUCKET = 'job-photos';
const MARKER = `/${BUCKET}/`;

/** Jobs store the file path; older jobs stored a full public URL. Both give the path inside the bucket. */
export function photoPath(stored: string) {
  const i = stored.indexOf(MARKER);
  return stored.startsWith('http') && i >= 0 ? decodeURIComponent(stored.slice(i + MARKER.length).split('?')[0]) : stored;
}

/**
 * Temporary links (valid for 1 hour) for a job's photos. The bucket is private, so a link that is passed on
 * or found later no longer works. `key` is the stored value, used to remove a photo when editing.
 */
export async function signedPhotos(stored: string[] | null | undefined): Promise<{ key: string; url: string }[]> {
  const list = (stored ?? []).filter(Boolean);
  if (list.length === 0) return [];
  const { data } = await db().storage.from(BUCKET).createSignedUrls(list.map(photoPath), 60 * 60);
  return list
    .map((key, i) => ({ key, url: data?.[i]?.signedUrl ?? '' }))
    .filter((p) => p.url);
}

/** Deletes photo files that were removed from a job. Failures are ignored: the job itself is already updated. */
export async function deletePhotos(stored: string[]) {
  if (stored.length === 0) return;
  await db().storage.from(BUCKET).remove(stored.map(photoPath)).catch(() => null);
}
