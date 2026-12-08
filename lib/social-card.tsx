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
          <div style={{ display: 'flex', alignItems: 'center', height: 134 }}>
            <svg viewBox="0 0 100 100" width="174" height="174" fill="none" aria-label="Observatorio IA México" role="img">
                  <defs>
                    <linearGradient id="cardIris" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#06b6d4" />
                      <stop offset="1" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>
                  <path d="M6 50 Q50 22 94 50 Q50 78 6 50 Z" stroke="#cbd5e1" strokeWidth="3" />
                  <circle cx="50" cy="50" r="23" stroke="url(#cardIris)" strokeWidth="4" strokeDasharray="9 7" />
                  <circle cx="50" cy="50" r="14" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 6" />
                  <circle cx="73" cy="50" r="3.5" fill="url(#cardIris)" />
                  <circle cx="27" cy="50" r="3.5" fill="url(#cardIris)" />
                  <circle cx="50" cy="27" r="3.5" fill="url(#cardIris)" />
                  <circle cx="50" cy="50" r="8" fill="url(#cardIris)" />
            </svg>
          </div>
          <div style={{ display: 'flex', marginTop: 10, borderTop: '3px solid #5143a0' }} />
          <div style={{ display: 'flex', marginTop: 25, fontSize: 82, lineHeight: 1.04, fontWeight: 700, letterSpacing: -4 }}>
            Observatorio
          </div>
          <div style={{ display: 'flex', fontSize: 122, lineHeight: 1.02, fontWeight: 700, letterSpacing: -6, color: '#40388b' }}>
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
