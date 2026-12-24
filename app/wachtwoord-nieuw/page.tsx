import Link from 'next/link';
import { NewPasswordForm } from '../components/AuthForms';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { adminSecondStep } from '@/lib/mfa';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nieuw wachtwoord – SchildersConnect', robots: { index: false } };

export default async function Page() {
  const { profile } = await getSession();
  // With an authenticator app set up, the password can only change after the app code: a stolen mailbox alone is not enough.
  if (profile?.role === 'admin' && (await adminSecondStep()) === 'verify') redirect('/beveiliging/tweestaps?next=%2Fwachtwoord-nieuw');
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 460 }}>
        <div className="card">
          <h1 style={{ fontSize: '1.7rem' }}>Kies een nieuw wachtwoord</h1>
          {profile ? (
            <>
              <p className="muted">Voor {profile.email}.</p>
              <NewPasswordForm />
            </>
          ) : (
            <div className="alert alert-error">
              Deze link is verlopen of in een andere browser geopend. <Link href="/wachtwoord-vergeten">Vraag een nieuwe link aan</Link>.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
