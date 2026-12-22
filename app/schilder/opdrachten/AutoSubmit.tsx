'use client';
import type { ReactNode } from 'react';

/** Filter form that applies itself when a choice changes; the button stays for keyboard and no-JS use. */
export function AutoSubmit({ children }: { children: ReactNode }) {
  return (
    <form method="get" className="job-filters" onChange={(e) => (e.currentTarget as HTMLFormElement).requestSubmit()}>
      {children}
    </form>
  );
}
