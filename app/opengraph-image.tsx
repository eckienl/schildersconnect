import { ImageResponse } from 'next/og';
import { BRAND } from '@/lib/brand';

export const alt = 'SchildersConnect – vind de juiste schilder voor jouw schilderwerk';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '80px', background: BRAND.navy, color: BRAND.white }}>
        <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, fontStyle: 'italic' }}>
          Schilders<span style={{ color: BRAND.orange }}>Connect</span>
        </div>
        <div style={{ display: 'flex', fontSize: 40, marginTop: 28, maxWidth: 900, lineHeight: 1.25 }}>Een goede schilder vinden, zonder gedoe</div>
        <div style={{ display: 'flex', fontSize: 28, marginTop: 24, opacity: 0.8 }}>Gratis reacties van gescreende schilders in heel Nederland</div>
      </div>
    ),
    size,
  );
}
