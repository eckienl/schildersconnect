import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { adminSecondStep } from '@/lib/mfa';
import { TwoStep } from './TwoStep';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tweestapsverificatie | SchildersConnect', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith('/') && !sp.next.startsWith('//') ? sp.next : '/admin';
  const { profile } = await getSession();
  if (!profile) redirect(`/inloggen?next=${encodeURIComponent(`/beveiliging/tweestaps?next=${next}`)}`);
  if (profile.role !== 'admin') redirect('/');
  const step = await adminSecondStep();
  if (step === 'ok') redirect(next);
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 520 }}>
        <div className="card">
          <h1 style={{ fontSize: '1.7rem' }}>{step === 'enroll' ? 'Tweestapsverificatie instellen' : 'Bevestig dat jij het bent'}</h1>
          <TwoStep mode={step} next={next} />
        </div>
      </div>
    </div>
  );
}
