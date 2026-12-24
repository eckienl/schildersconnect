import Link from 'next/link';
import { NewPasswordForm } from '../components/AuthForms';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nieuw wachtwoord – SchildersConnect', robots: { index: false } };

export default async function Page() {
  const { profile } = await getSession();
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
