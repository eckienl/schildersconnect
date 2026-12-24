/** Stars with the number beside them, so the score never depends on colour alone. */
export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="stars" aria-label={`${value.toFixed(1).replace('.', ',')} van 5 sterren${count !== undefined ? `, ${count} ${count === 1 ? 'beoordeling' : 'beoordelingen'}` : ''}`}>
      <span className="stars-row" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} width={size} height={size} viewBox="0 0 24 24" className={n <= rounded ? 'on' : n - 0.5 === rounded ? 'half' : ''}>
            <defs><linearGradient id={`h${n}`}><stop offset="50%" stopColor="currentColor" /><stop offset="50%" stopColor="transparent" /></linearGradient></defs>
            <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" />
          </svg>
        ))}
      </span>
      <span className="stars-num">{value.toFixed(1).replace('.', ',')}{count !== undefined && <span className="stars-count"> ({count})</span>}</span>
    </span>
  );
}

/** Stars when a painter has reviews; otherwise an honest "new" label instead of an empty spot. */
export function RatingOrNew({ rating }: { rating?: { avg: number; count: number } | null }) {
  return rating && rating.count > 0
    ? <Stars value={rating.avg} count={rating.count} />
    : <span className="label-new">Nieuw op SchildersConnect</span>;
}
