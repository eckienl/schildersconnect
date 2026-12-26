import { JOB_TYPES } from '@/lib/config';

/** The first step of the job, right in the hero: what and where, then on to the wizard with both filled in. */
export function HeroSearch() {
  return (
    <form action="/klus-plaatsen" method="get" className="search" role="search" aria-label="Klus plaatsen">
      <label className="search-field">
        <span>Wat wil je laten schilderen?</span>
        <select name="soort" defaultValue="">
          <option value="" disabled>Bijv. kozijnen</option>
          {JOB_TYPES.map((t) => <option key={t} value={t}>{t.replace(' / ', ' en ')}</option>)}
        </select>
      </label>
      <label className="search-field">
        <span>Plaats</span>
        <input name="plaats" placeholder="Woonplaats" autoComplete="address-level2" />
      </label>
      <button type="submit" className="btn btn-lg search-go">Plaats je klus</button>
    </form>
  );
}
