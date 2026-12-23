'use client';
import { useState } from 'react';
import { submitReview } from '@/app/account/actions';

const WORDS = ['', 'Slecht', 'Matig', 'Oké', 'Goed', 'Uitstekend'];

export function ReviewForm({ responseId }: { responseId: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || rating;
  return (
    <form action={submitReview} className="form">
      <input type="hidden" name="response_id" value={responseId} />
      <fieldset className="star-pick">
        <legend>Je oordeel</legend>
        <div className="star-pick-row" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={n <= shown ? 'on' : ''} onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} required checked={rating === n} onChange={() => setRating(n)} />
              <svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>
              <span className="sr-only">{n} {n === 1 ? 'ster' : 'sterren'}</span>
            </label>
          ))}
          <span className="star-pick-word" aria-live="polite">{WORDS[shown]}</span>
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="body">Je ervaring (optioneel)</label>
        <textarea id="body" name="body" rows={5} maxLength={1000} placeholder="Bijvoorbeeld: snel gereageerd, netjes afgeplakt, op tijd klaar." />
        <span className="hint">Geen telefoonnummers, adressen of namen van anderen.</span>
      </div>
      <button className="btn btn-lg" disabled={!rating}>Beoordeling plaatsen</button>
    </form>
  );
}
