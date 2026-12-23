import Link from 'next/link';
import { MONTHS } from '@/lib/period';
import { AutoSubmit } from '@/app/schilder/opdrachten/AutoSubmit';

/** Two dropdowns, year and month, that filter the list below. */
export function PeriodFilter({ years, year, month, resetHref }: { years: number[]; year: number | null; month: number | null; resetHref: string }) {
  return (
    <AutoSubmit>
      <label className="job-filter">
        <span>Jaar</span>
        <select name="jaar" defaultValue={year ? String(year) : ''}>
          <option value="">Alle jaren</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </label>
      <label className="job-filter">
        <span>Maand</span>
        <select name="maand" defaultValue={month ? String(month) : ''} disabled={!year}>
          <option value="">{year ? 'Hele jaar' : 'Kies eerst een jaar'}</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
        </select>
      </label>
      <noscript><button className="btn btn-sm" type="submit">Toon</button></noscript>
      {year && <Link href={resetHref} className="job-filter-reset">Filter wissen</Link>}
    </AutoSubmit>
  );
}
