import Link from 'next/link';
import { AutoSubmit } from '../schilder/opdrachten/AutoSubmit';
import { LOG_KINDS, LOG_LABEL, LOG_PERIODS, deviceName, logQuery, type LogFilter, type LogRow } from '@/lib/securityLogKinds';

const TZ = 'Europe/Amsterdam';
const nl = (n: number) => n.toLocaleString('nl-NL');
const day = (at: string) => new Date(at).toLocaleDateString('nl-NL', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const time = (at: string) => new Date(at).toLocaleTimeString('nl-NL', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Props = {
  filter: LogFilter; page: number; perPage: number; rows: LogRow[]; total: number;
  attention: { rows: LogRow[]; total: number };
  handle: (formData: FormData) => void | Promise<void>;
};

export function SecurityLog({ filter, page, perPage, rows, total, attention, handle }: Props) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const href = (p: number) => `/admin?tab=beveiliging&${logQuery(filter, p > 1 ? { pagina: String(p) } : {})}`;
  const active = Boolean(filter.soort || filter.account || filter.periode !== '30');
  const back = logQuery(filter, page > 1 ? { pagina: String(page) } : {});
  const days: { day: string; rows: LogRow[] }[] = [];
  for (const r of rows) {
    const d = day(r.at);
    if (days[days.length - 1]?.day !== d) days.push({ day: d, rows: [] });
    days[days.length - 1].rows.push(r);
  }
  return (
    <div className="log">
      {attention.total === 0 ? (
        <div className="alert alert-success">Geen open alarmen. Er is niets dat je nu moet bekijken.</div>
      ) : (
        <section className="log-attention" aria-labelledby="log-aandacht">
          <h2 id="log-aandacht">Bekijk dit even ({nl(attention.total)})</h2>
          <p className="small muted">Herken je het? Vink het dan af. Zo niet: wijzig je wachtwoord, blokkeer het account in Supabase en volg het datalekprotocol.</p>
          <ul>
            {attention.rows.map((r) => (
              <li key={r.id} className={r.action === 'alarm' ? 'is-alarm' : ''}>
                <div>
                  <strong>{r.action === 'alarm' ? r.detail || 'Alarm' : 'Inlog op het beheer vanaf een nieuw apparaat'}</strong>
                  <div className="small muted">{[r.email, `${day(r.at)} om ${time(r.at)}`, deviceName(r.ua), r.ip].filter(Boolean).join(', ')}</div>
                </div>
                <form action={handle}>
                  <input type="hidden" name="id" value={r.id} /><input type="hidden" name="back" value={back} />
                  <button className="btn btn-ghost btn-sm">Afvinken</button>
                </form>
              </li>
            ))}
          </ul>
          {attention.total > attention.rows.length && <p className="small muted">De nieuwste {attention.rows.length} staan hier. Vink ze af om de rest te zien.</p>}
        </section>
      )}

      <div className="log-head">
        <h2>Logboek</h2>
        {total > 0 && <a className="btn btn-ghost btn-sm" href={`/admin/logboek?${logQuery(filter)}`} download>Download als bestand</a>}
      </div>
      <AutoSubmit>
        <input type="hidden" name="tab" value="beveiliging" />
        <label className="job-filter"><span>Soort</span>
          <select name="soort" defaultValue={filter.soort}>
            <option value="">Alles</option>
            {LOG_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label className="job-filter"><span>Periode</span>
          <select name="periode" defaultValue={filter.periode}>
            {LOG_PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label className="job-filter"><span>Zoek op e-mailadres</span>
          <input type="search" name="account" defaultValue={filter.account} placeholder="Deel van het adres" autoComplete="off" />
        </label>
        <noscript><button className="btn btn-sm" type="submit">Toon</button></noscript>
        {active && <Link href="/admin?tab=beveiliging" className="job-filter-reset">Filters wissen</Link>}
      </AutoSubmit>
      <p className="job-count">{total === 0 ? 'Geen regels' : total === 1 ? '1 regel' : `${nl(total)} regels`}</p>

      {rows.length === 0 ? <div className="empty">{active ? 'Niets gevonden met deze filters.' : 'Er is de laatste 30 dagen niets gelogd.'}</div> : days.map((d) => (
        <section key={d.day} className="log-day">
          <h3>{sentence(d.day)}</h3>
          <ul>
            {d.rows.map((r) => (
              <li key={r.id}>
                <time dateTime={r.at}>{time(r.at)}</time>
                <span className={`badge ${LOG_LABEL[r.action]?.[1] ?? ''}`}>{LOG_LABEL[r.action]?.[0] ?? r.action}</span>
                <div className="log-what">
                  <div>{r.email || 'Onbekend account'}</div>
                  {r.detail && <div className="small">{sentence(r.detail)}</div>}
                  {(r.ip || r.ua) && <div className="small muted">{[deviceName(r.ua), r.ip].filter(Boolean).join(', ')}</div>}
                  {r.handled_at && <div className="small log-done">Afgevinkt door {r.handled_by || 'beheer'} op {day(r.handled_at)}</div>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {pages > 1 && (
        <nav className="pager" aria-label="Pagina's">
          {page > 1 ? <Link className="btn btn-ghost btn-sm" href={href(page - 1)}>Nieuwer</Link> : <span />}
          <span className="muted small">Pagina {nl(page)} van {nl(pages)}</span>
          {page < pages ? <Link className="btn btn-ghost btn-sm" href={href(page + 1)}>Ouder</Link> : <span />}
        </nav>
      )}

      <details className="log-help">
        <summary>Wanneer krijg je een alarm, en hoe lang bewaren we dit?</summary>
        <ul>
          <li>Bij 3 mislukte inlogs of verkeerde codes binnen een uur op een beheeraccount, en bij 8 mislukte inlogs op een gewoon account.</li>
          <li>Als één account binnen een uur 40 keer contactgegevens bekijkt.</li>
          <li>Als iemand binnen 7 dagen 3 keer contactgegevens probeert te delen vóór de keuze. De site weigert zo&rsquo;n tekst meteen.</li>
          <li>Bij elke inlog op het beheer krijgen alle beheerders een mail.</li>
          <li>Regels ouder dan een jaar worden elke dag vanzelf verwijderd. Een download bevat persoonsgegevens: bewaar hem veilig en gooi hem weg als je hem niet meer nodig hebt.</li>
        </ul>
      </details>
    </div>
  );
}
