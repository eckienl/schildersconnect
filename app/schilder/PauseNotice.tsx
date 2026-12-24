/** Shown to a painter whose account is paused after letting three choices lapse. */
export function PauseNotice({ until }: { until?: string | null }) {
  if (!until || new Date(until).getTime() <= Date.now()) return null;
  const date = new Date(until).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
  return (
    <div className="alert alert-error" role="status">
      <strong>Je account staat op pauze tot {date}.</strong> Je bent drie keer door een klant gekozen zonder op tijd te bevestigen.
      Tot die datum kun je niet reageren op nieuwe klussen. Daarna gaat je account vanzelf weer open. Niet mee eens? Dan kun je bezwaar maken via de contactpagina; we reageren binnen 14 dagen.
    </div>
  );
}
