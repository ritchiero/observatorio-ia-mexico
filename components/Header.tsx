'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { dict } from '@/lib/i18n/dictionary';

export default function Header() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuOpen = openOn === pathname;
  const isEn = pathname === '/en' || pathname.startsWith('/en/');
  const t = dict(isEn ? 'en' : 'es').nav;
  const p = (es: string) => (isEn ? `/en${es}` : es);
  // Ruta espejo en el otro idioma: /en/hemeroteca/x <-> /hemeroteca/x.
  // ?hl= persiste la elección en cookie (proxy.ts) para la detección automática
  // de idioma en la portada; por eso el switcher es <a> plano, sin prefetch.
  const otherLocaleHref = isEn
    ? `${pathname.replace(/^\/en/, '') || '/'}?hl=es`
    : `/en${pathname}?hl=en`;

  // La home usa su propio header glass (hero inmersivo) y el mapa vivo es
  // vitrina de pantalla completa; ocultamos el header global en ambos.
  if (pathname === '/' || pathname === '/en' || pathname === '/mapa-vivo' || pathname === '/en/mapa-vivo') return null;

  const primary = [['/legislacion', t.legislacion], ['/casos-ia', t.casos], ['/hemeroteca', t.hemeroteca]];
  const secondary = [
    ['/', t.tracker],
    ['/proceso-legislativo', t.proceso],
    ['/grafo', t.grafo],
    ['/informe-2026', t.informe],
    ['/recap', t.recap],
    ['/ia-pi', t.iaPi],
    ['/fabrica-ia', isEn ? 'AI Factory' : 'Fábrica de IA'],
    ['/historial', t.actividad],
    ['/mapa-vivo', t.mapaVivo],
    ['/metodologia', t.metodologia],
  ];
  const current = (href: string) => pathname === p(href) || (href !== '/' && pathname.startsWith(p(href) + '/'));
  const more = isEn ? 'More' : 'Más';

  return (
    <header className="relative z-20 border-b border-slate-200 bg-white"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setOpenOn(null);
          buttonRef.current?.focus();
        }
      }}>
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-8">
          <Link href={p('/')} className="row-start-1 justify-self-start transition-opacity hover:opacity-80">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9">
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" aria-label="Observatorio IA México" role="img">
                  <defs>
                    <linearGradient id="headerIris" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#06b6d4" />
                      <stop offset="1" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>
                  <path d="M6 50 Q50 22 94 50 Q50 78 6 50 Z" stroke="#cbd5e1" strokeWidth="3" />
                  <circle cx="50" cy="50" r="23" stroke="url(#headerIris)" strokeWidth="4" strokeDasharray="9 7" />
                  <circle cx="50" cy="50" r="14" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 6" />
                  <circle cx="73" cy="50" r="3.5" fill="url(#headerIris)" />
                  <circle cx="27" cy="50" r="3.5" fill="url(#headerIris)" />
                  <circle cx="50" cy="27" r="3.5" fill="url(#headerIris)" />
                  <circle cx="50" cy="50" r="8" fill="url(#headerIris)" />
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-sans-tech text-[11px] sm:text-xs tracking-[0.2em] text-gray-900/60 uppercase">Observatorio</span>
                <span className="font-serif-display text-base sm:text-lg leading-none text-gray-900 font-bold">IA México</span>
              </div>
            </div>
          </Link>

        <nav aria-label={isEn ? 'Main sections' : 'Secciones principales'}
          className="col-span-2 row-start-2 grid grid-cols-3 items-stretch border-t border-slate-100 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex lg:gap-1 lg:border-t-0">
          {primary.map(([href, label]) => (
            <Link key={href} href={p(href)} aria-current={current(href) ? 'page' : undefined} onClick={() => setOpenOn(null)}
              className={`flex min-h-11 items-center justify-center px-1.5 text-center text-sm font-semibold underline-offset-4 hover:text-cyan-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 sm:px-4 ${current(href) ? 'text-cyan-800 underline' : 'text-slate-700'}`}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="relative col-start-2 row-start-1 flex min-h-14 items-center gap-2 justify-self-end lg:col-start-3 lg:min-h-16">
          <button type="button" ref={buttonRef} aria-expanded={menuOpen} aria-controls="observatorio-more"
            onClick={() => setOpenOn(menuOpen ? null : pathname)}
            className="flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-slate-700 hover:text-cyan-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700">
            {more}
            <svg viewBox="0 0 16 16" className={`h-3 w-3 motion-safe:transition-transform ${menuOpen ? 'rotate-180' : ''}`} aria-hidden="true" fill="none">
              <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <a href={otherLocaleHref} lang={isEn ? 'es' : 'en'} hrefLang={isEn ? 'es' : 'en'}
            aria-label={isEn ? 'Ver en español' : 'View in English'}
            className="flex min-h-11 min-w-10 items-center justify-center font-mono text-xs font-semibold text-slate-600 underline-offset-4 hover:text-cyan-800 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700">
            {isEn ? 'ES' : 'EN'}
          </a>
          <nav id="observatorio-more" aria-label={isEn ? 'More sections' : 'Más secciones'} hidden={!menuOpen}
            className="absolute right-0 top-full z-10 w-52 max-w-[calc(100vw-2rem)] max-h-[calc(100vh-4rem)] overflow-y-auto border border-slate-200 bg-white p-1 shadow-md">
            {secondary.map(([href, label]) => (
              <Link key={href} href={p(href)} aria-current={current(href) ? 'page' : undefined} onClick={() => setOpenOn(null)}
                className={`flex min-h-11 items-center px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-cyan-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-700 ${current(href) ? 'bg-slate-50 font-semibold' : ''}`}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
