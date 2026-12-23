import { PHOTOS, PHOTOS_SMALL } from '@/lib/sitePhotos';
import { PHOTO_SCENES } from '@/lib/photoScenes';

/**
 * A photo slot. With a file set in lib/sitePhotos.ts it shows the photo; without one it shows a drawn
 * stand-in: a wall in the brand's light tint with a freshly rolled stroke, so the page never looks empty.
 */
export function Photo({ name, alt, className = '', priority = false }: { name: string; alt: string; className?: string; priority?: boolean }) {
  const file = PHOTOS[name];
  if (file) {
    return (
      <div className={`photo ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/img/site/${file}`} srcSet={PHOTOS_SMALL[name] ? `/img/site/${PHOTOS_SMALL[name]} 1024w, /img/site/${file} 2048w` : undefined} sizes={PHOTOS_SMALL[name] ? '(max-width: 720px) 100vw, 1200px' : undefined} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      </div>
    );
  }
  return (
    <div className={`photo photo-empty ${className}`} role="img" aria-label={alt}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="400" height="300" fill="var(--photo-wall)" />
        {PHOTO_SCENES[name] && <g dangerouslySetInnerHTML={{ __html: PHOTO_SCENES[name] }} />}
        <path d="M-20 210 C 60 170, 120 250, 200 205 S 340 170, 420 200 L 420 320 L -20 320 Z" fill="var(--photo-paint)" />
        <path d="M-20 210 C 60 170, 120 250, 200 205 S 340 170, 420 200" fill="none" stroke="var(--photo-edge)" strokeWidth="3" />
        <g transform="translate(210 118) rotate(-18)">
          <rect x="-46" y="-16" width="92" height="32" rx="14" fill="var(--orange)" />
          <path d="M46 0 h14 v44 h-40 v26" fill="none" stroke="var(--navy)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="12" y="68" width="16" height="40" rx="6" fill="var(--navy)" />
        </g>
      </svg>
      {/* Lege fotoplek: welke foto hier hoort staat in lib/sitePhotos.ts (PHOTO_HINTS). */}
    </div>
  );
}
