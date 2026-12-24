/** Text pages (terms, privacy, FAQ, contact) in the site's media style: a navy title band, then the text on a light card. */
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <>
      <section className="h-hero h-hero-text-page">
        <div className="container h-hero-grid">
          <h1 className="h-title">{title}</h1>
          {updated && <p className="h-lead">Versie: {updated}</p>}
        </div>
      </section>
      <div className="section">
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="card legal">{children}</div>
        </div>
      </div>
    </>
  );
}
