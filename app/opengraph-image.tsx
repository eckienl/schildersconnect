import { ImageResponse } from 'next/og';
import { BRAND } from '@/lib/brand';

export const alt = 'SchildersConnect: de makkelijke manier om een schilder te zoeken';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '80px', background: BRAND.navy, color: BRAND.white }}>
        <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, fontStyle: 'italic' }}>
          Schilders<span style={{ color: BRAND.orange }}>Connect</span>
        </div>
        <div style={{ display: 'flex', fontSize: 40, marginTop: 28, maxWidth: 900, lineHeight: 1.25 }}>De makkelijke manier om een schilder te zoeken</div>
        <div style={{ display: 'flex', fontSize: 28, marginTop: 24, opacity: 0.8 }}>Het platform voor schilderwerk</div>
      </div>
    ),
    size,
  );
}
