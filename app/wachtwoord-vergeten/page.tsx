import { ResetRequestForm } from '../components/AuthForms';

export const metadata = { title: 'Wachtwoord vergeten – SchildersConnect', robots: { index: false } };

export default function Page() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 460 }}>
        <div className="card">
          <h1 style={{ fontSize: '1.7rem' }}>Wachtwoord vergeten</h1>
          <p className="muted">Vul je e-mailadres in. Je krijgt een mail met een link om een nieuw wachtwoord te kiezen. Open de link in deze browser.</p>
          <ResetRequestForm />
        </div>
      </div>
    </div>
  );
}
