import Link from 'next/link';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase/admin';

export const metadata = { title: 'Afmelden – SchildersConnect', robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function unsubscribe(formData: FormData) {
  'use server';
  const token = String(formData.get('t') ?? '');
  if (UUID.test(token)) await db().from('launch_signups').delete().eq('token', token);
  redirect('/binnenkort/afmelden?klaar=1');
}

/** A button instead of unsubscribing at once: mail apps open links by themselves to scan them. */
export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string; klaar?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="soon soon-single">
      <div className="soon-text">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="soon-logo" src="/img/sc-logo-wit.png?v=3" width={948} height={181} alt="SchildersConnect" />
        <div className="soon-main">
          {sp.klaar ? (
            <><h1>Je bent afgemeld</h1><p className="soon-lead">Je e-mailadres is verwijderd. Je krijgt geen mail meer van ons.</p></>
          ) : (
            <>
              <h1>Afmelden</h1>
              <p className="soon-lead">Je krijgt dan geen mail als SchildersConnect live gaat. We verwijderen je e-mailadres meteen.</p>
              <form action={unsubscribe}>
                <input type="hidden" name="t" value={sp.t ?? ''} />
                <button className="btn btn-orange">Ja, meld mij af</button>
              </form>
            </>
          )}
        </div>
        <p className="soon-foot"><Link href="/">Naar de homepage</Link><Link href="/privacy">Privacy</Link></p>
      </div>
    </div>
  );
}
