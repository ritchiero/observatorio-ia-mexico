import { ImageResponse } from 'next/og';

// The identity stays within the center square for clients that crop link cards.
export function renderObservatorioCard() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f6f3ed',
          color: '#1e1944',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ position: 'absolute', display: 'flex', top: 24, right: 24, bottom: 24, left: 24, border: '2px solid #d6d0df' }} />
        <div style={{ display: 'flex', flexDirection: 'column', width: 556 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 15, color: '#40388b', fontSize: 28, fontWeight: 700, letterSpacing: 3 }}>
            <div style={{ display: 'flex', width: 18, height: 18, backgroundColor: '#5143a0' }} />
            SEGUIMIENTO PÚBLICO
          </div>
          <div style={{ display: 'flex', marginTop: 26, borderTop: '3px solid #5143a0' }} />
          <div style={{ display: 'flex', marginTop: 25, fontSize: 78, lineHeight: 1.04, fontWeight: 700, letterSpacing: -4 }}>
            Observatorio
          </div>
          <div style={{ display: 'flex', fontSize: 118, lineHeight: 1.02, fontWeight: 700, letterSpacing: -6, color: '#40388b' }}>
            IA México
          </div>
          <div style={{ display: 'flex', marginTop: 27, fontSize: 29, fontWeight: 400, color: '#332d51' }}>
            Legislación · Gobierno · Justicia
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
