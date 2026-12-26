import Link from 'next/link';
import { Icon } from '../components/Icon';
import { Done } from '../components/Done';

export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string; nieuw?: string }> }) {
  const { email, nieuw } = await searchParams;
  return (
    <div className="auth-wrap">
      {nieuw && <Done lines={['Je opdracht', 'is geplaatst!']} param="nieuw" />}
      <div className="container auth-card">
        <div className="auth-done center">
          <span style={{ color: 'var(--green)', display: 'inline-flex' }}><Icon name="check" size={56} strokeWidth={2.4} /></span>
          <h1 style={{ fontSize: '1.7rem' }}>Je opdracht is geplaatst!</h1>
          <p>
            We hebben een bevestigingslink gestuurd naar <strong>{email || 'je e-mailadres'}</strong>. Klik op de link om je account te
            activeren. Daarna zie je de reacties van schilders in je account.
          </p>
          <p className="muted small">Geen mail ontvangen? Kijk in je spam-map.</p>
          <Link href="/inloggen" className="btn">Naar inloggen</Link>
        </div>
      </div>
    </div>
  );
}
