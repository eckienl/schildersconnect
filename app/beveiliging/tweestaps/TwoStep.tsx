'use client';
import { useActionState, useState, useTransition } from 'react';
import { startEnroll, verifyCode, type MfaState } from './actions';

/** Set up (scan the QR) or confirm with the 6-digit code from the authenticator app. */
export function TwoStep({ mode, next }: { mode: 'enroll' | 'verify'; next: string }) {
  const [setup, setSetup] = useState<MfaState | null>(null);
  const [pending, start] = useTransition();
  const [state, action, verifying] = useActionState(verifyCode, {} as MfaState);

  if (mode === 'enroll' && !setup?.factorId) {
    return (
      <div className="stack">
        <p>Het beheer is extra beveiligd. Je logt voortaan in met je wachtwoord én een code uit een app op je telefoon. Zo komt niemand binnen met alleen je wachtwoord.</p>
        <ol className="tw-steps">
          <li>Installeer een app zoals Google Authenticator, Microsoft Authenticator of 1Password.</li>
          <li>Klik hieronder op Instellen en scan de QR-code met die app.</li>
          <li>Vul de code van 6 cijfers in die de app laat zien.</li>
        </ol>
        {setup?.error && <div className="alert alert-error">{setup.error}</div>}
        <button className="btn btn-lg" disabled={pending} onClick={() => start(async () => setSetup(await startEnroll()))}>
          {pending ? 'Bezig…' : 'Instellen'}
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="form">
      {mode === 'enroll' && setup?.qr && (
        <div className="tw-qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qr} alt="QR-code om te scannen met je authenticator-app" width={200} height={200} />
          <p className="small muted">Lukt scannen niet? Voer deze sleutel handmatig in: <code>{setup.secret}</code></p>
        </div>
      )}
      {mode === 'verify' && <p>Open je authenticator-app en vul de code van 6 cijfers in.</p>}
      <input type="hidden" name="next" value={next} />
      {setup?.factorId && <input type="hidden" name="factor_id" value={setup.factorId} />}
      <div className="field">
        <label htmlFor="code">Code uit je app</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus className="tw-code" />
      </div>
      {state.error && <div className="alert alert-error">{state.error}</div>}
      <button className="btn btn-lg" disabled={verifying}>{verifying ? 'Controleren…' : 'Bevestigen'}</button>
    </form>
  );
}
