'use client';
import { useState } from 'react';
import { PASSWORD_RULES, passwordScore } from '@/lib/password';

const LEVELS = ['', 'Zwak', 'Redelijk', 'Sterk', 'Heel sterk'];

/** Password input with a show/hide button and, for new passwords, a strength bar and the rules ticked off live. */
export function PasswordField({ id = 'password', name = 'password', label, isNew = false, required = true }: {
  id?: string; name?: string; label: string; isNew?: boolean; required?: boolean;
}) {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);
  const score = passwordScore(value);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pw-wrap">
        <input
          id={id} name={name} type={show ? 'text' : 'password'} required={required}
          autoComplete={isNew ? 'new-password' : 'current-password'} minLength={isNew ? 8 : undefined}
          value={value} onChange={(e) => setValue(e.target.value)} aria-describedby={isNew ? `${id}-rules` : undefined}
        />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-controls={id}>
          {show ? 'Verberg' : 'Toon'}
        </button>
      </div>
      {isNew && (
        <div id={`${id}-rules`} className="pw-meter" data-score={score}>
          <div className="pw-bar" aria-hidden="true"><span /><span /><span /><span /></div>
          <div className="pw-level" aria-live="polite">{value ? `Wachtwoord: ${LEVELS[score].toLowerCase()}` : 'Kies een sterk wachtwoord'}</div>
          <ul className="pw-rules">
            {PASSWORD_RULES.map((r) => {
              const ok = r.test(value);
              return <li key={r.id} className={ok ? 'ok' : undefined}><span aria-hidden="true">{ok ? '✓' : '○'}</span> {r.label}<span className="sr-only">{ok ? ' (klopt)' : ' (nog niet)'}</span></li>;
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Just the input with the show/hide button, for the login form (no rules there). */
export function PasswordInput({ id = 'password', name = 'password' }: { id?: string; name?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input id={id} name={name} type={show ? 'text' : 'password'} autoComplete="current-password" />
      <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-controls={id}>
        {show ? 'Verberg' : 'Toon'}
      </button>
    </div>
  );
}
