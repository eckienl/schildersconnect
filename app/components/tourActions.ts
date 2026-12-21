'use server';

import { db } from '@/lib/supabase/admin';
import { getSession } from '@/lib/session';

const VIEWS = ['klant', 'schilder', 'admin'];

/** Remember that this user finished or skipped the tour for one view. */
export async function markTourSeen(view: string) {
  if (!VIEWS.includes(view)) return;
  const { profile } = await getSession();
  if (!profile) return;
  const seen = new Set(profile.tours_seen ?? []);
  if (seen.has(view)) return;
  seen.add(view);
  await db().from('profiles').update({ tours_seen: [...seen] }).eq('id', profile.id);
}
