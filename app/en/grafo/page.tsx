'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import GrafoEcosistema, { EstadoFilter, NodoLite, PoderFilter } from '@/components/GrafoEcosistema';
import { PLAYBACK_INICIO, visibleEnAnio } from '@/lib/grafo-tiempo';
import GrafoResultados from '@/components/GrafoResultados';
import { buscarMapa, normalizarBusquedaGrafo, type VecinosBusqueda } from '@/lib/grafo-busqueda-local';
import { contarRegistrosVisibles } from '@/lib/grafo-presentacion';

// Twin en inglés de app/grafo/page.tsx — misma lógica, mismos datos, strings en inglés.
// El buscador manda lang:'en' a /api/grafo/buscar para respuesta y fast-path en inglés.

const T = {
  void: '#05070C', text: '#E7ECF7', body: '#B5BFD4',
  cyan: '#3DE0FF', blue: '#4D7BFF', violet: '#A47CFF',
};

function IrisMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs><linearGradient id="grafoIrisEn" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#3DE0FF" /><stop offset="1" stopColor="#4D7BFF" /></linearGradient></defs>
      <path d="M6 50 Q50 24 94 50 Q50 76 6 50 Z" stroke="#48556F" strokeWidth="4" />
      <circle cx="50" cy="50" r="21" stroke="url(#grafoIrisEn)" strokeWidth="6" strokeDasharray="11 8" />
      <circle cx="50" cy="50" r="9" fill="url(#grafoIrisEn)" />
    </svg>
  );
}

const PODER_COLOR: Record<string, string> = {
  anuncio: '#22d3ee', iniciativa: '#7ea2ff', caso: '#c084fc',
  actor: '#94a3b8', camara: '#7ea2ff', tema: '#34d399', persona: '#fbbf24',
};
const PODER_META: { key: keyof PoderFilter; label: string; color: string }[] = [
  { key: 'anuncio', label: 'Announcements', color: '#22d3ee' },
  { key: 'iniciativa', label: 'Bills', color: '#7ea2ff' },
  { key: 'caso', label: 'Cases', color: '#c084fc' },
];
const ESTADOS: { key: EstadoFilter; label: string }[] = [
  { key: 'todos', label: 'All' },
  { key: 'nuevo', label: 'New' },
  { key: 'vigente', label: 'Active' },
  { key: 'tramite', label: 'In progress' },
  { key: 'inactivo', label: 'Inactive' },
];

export default function GrafoPageEn() {
  const [stats, setStats] = useState<{
    anuncios: number; iniciativas: number; casos: number; comunidades?: number;
    anual?: { porAnio: Record<string, { anuncios: number; iniciativas: number; casos: number }>; sinFecha: { anuncios: number; iniciativas: number; casos: number } };
  } | null>(null);
  const [poderes, setPoderes] = useState<PoderFilter>({ anuncio: true, iniciativa: true, caso: true });
  const [estado, setEstado] = useState<EstadoFilter>('todos');
  const [filtrosOpen, setFiltrosOpen] = useState(false);

  const [nodos, setNodos] = useState<NodoLite[]>([]);
  const [searchNeighbors, setSearchNeighbors] = useState<VecinosBusqueda>(() => new Map());
  const searchResultsRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [ai, setAi] = useState<{ respuesta: string; nodos: { id: string; label: string; type: string }[] } | null>(null);
  const [spotlight, setSpotlight] = useState<string[] | null>(null);
  const [travel, setTravel] = useState<{ id: string; t: number } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [hubsOpen, setHubsOpen] = useState(false);
  const [hydratedUrl, setHydratedUrl] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    const qParam = p.get('q');
    if (qParam) {
      setQuery(qParam);
      setResultsOpen(true);
    }
    const estParam = p.get('estado') as EstadoFilter | null;
    if (estParam && ['todos', 'nuevo', 'vigente', 'tramite', 'inactivo'].includes(estParam)) {
      setEstado(estParam);
    }
    const tipoParam = p.get('tipo');
    if (tipoParam) {
      const set = new Set(tipoParam.split(',').map((s) => s.trim()));
      setPoderes({
        anuncio: set.has('anuncio'),
        iniciativa: set.has('iniciativa'),
        caso: set.has('caso'),
      });
    }
    const desdeP = Number(p.get('desde'));
    const hastaP = Number(p.get('hasta'));
    if (Number.isFinite(desdeP) && Number.isFinite(hastaP) && desdeP > 2000 && hastaP >= desdeP) {
      setPeriodo({ desde: desdeP, hasta: hastaP });
    }
    const nodoP = p.get('nodo');
    if (nodoP) setTravel({ id: nodoP, t: Date.now() });
    setHydratedUrl(true);
  }, []);

  const [historia, setHistoria] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ANIO_ACTUAL = useMemo(() => {
    const hoy = new Date().getFullYear();
    const ys = Object.keys(stats?.anual?.porAnio ?? {}).map(Number).filter(Number.isFinite);
    return ys.length ? Math.min(Math.max(...ys), hoy) : hoy;
  }, [stats]);
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const estadoGuardado = useRef<EstadoFilter>('todos');

  const [periodo, setPeriodo] = useState<{ desde: number; hasta: number } | null>(null);
  const periodoGuardado = useRef<{ desde: number; hasta: number } | null>(null);
  const filtrosRef = useRef<HTMLDivElement>(null);
  const [viewIds, setViewIds] = useState<Set<string> | null>(null);
  const visible = useMemo(() => contarRegistrosVisibles(nodos, viewIds), [nodos, viewIds]);
  useEffect(() => {
    if (!filtrosOpen) return;
    const onDown = (e: PointerEvent) => {
      if (filtrosRef.current && !filtrosRef.current.contains(e.target as Node)) setFiltrosOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [filtrosOpen]);
  const ANIOS = useMemo(() => {
    const ys = Object.keys(stats?.anual?.porAnio ?? {}).map(Number).filter(Number.isFinite);
    if (!ys.length) return [];
    const [min, max] = [Math.min(...ys), Math.max(...ys)];
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  }, [stats]);
  const sumaPeriodo = (p: { desde: number; hasta: number }) => {
    const acc = { anuncios: 0, iniciativas: 0, casos: 0 };
    for (const [k, v] of Object.entries(stats?.anual?.porAnio ?? {})) {
      const y = Number(k);
      if (y >= p.desde && y <= p.hasta) { acc.anuncios += v.anuncios; acc.iniciativas += v.iniciativas; acc.casos += v.casos; }
    }
    return acc;
  };
  const rango = (desde: number, hasta: number) =>
    desde === ANIOS[0] && hasta === ANIOS[ANIOS.length - 1] ? null : { desde, hasta };
  const setDesde = (d: number) => setPeriodo((p) => rango(d, Math.max(d, p?.hasta ?? ANIOS[ANIOS.length - 1])));
  const setHasta = (h: number) => setPeriodo((p) => rango(Math.min(h, p?.desde ?? ANIOS[0]), h));
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  const anioVacio = (y: number) => {
    const r = stats?.anual?.porAnio?.[String(y)];
    return !r || (r.anuncios + r.iniciativas + r.casos === 0);
  };
  const acumuladoHasta = (y: number) => {
    const acc = { anuncios: 0, iniciativas: 0, casos: 0 };
    const porAnio = stats?.anual?.porAnio ?? {};
    for (const [k, v] of Object.entries(porAnio)) {
      if (Number(k) <= y) { acc.anuncios += v.anuncios; acc.iniciativas += v.iniciativas; acc.casos += v.casos; }
    }
    return acc;
  };
  const abrirHistoria = () => {
    estadoGuardado.current = estado;
    periodoGuardado.current = periodo;
    setEstado('todos');
    setPeriodo(null);
    setFiltrosOpen(false);
    setAnio(ANIO_ACTUAL);
    setHistoria(true);
    limpiarAi();
  };
  const cerrarHistoria = () => {
    setHistoria(false);
    setPlaying(false);
    setAnio(ANIO_ACTUAL);
    setEstado(estadoGuardado.current);
    setPeriodo(periodoGuardado.current);
  };
  const play = () => {
    if (reducedMotion) return;
    if (anio >= ANIO_ACTUAL) setAnio(PLAYBACK_INICIO);
    setPlaying(true);
  };
  useEffect(() => {
    if (!historia || !playing) return;
    if (anio >= ANIO_ACTUAL) { setPlaying(false); return; }
    const dur = anioVacio(anio) ? 350 : 1000;
    const t = setTimeout(() => setAnio((y) => Math.min(y + 1, ANIO_ACTUAL)), dur);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historia, playing, anio, ANIO_ACTUAL]);

  const corte = historia && anio < ANIO_ACTUAL ? anio : null;

  const { resultados: results, directos, ocultos } = useMemo(() => buscarMapa(
    nodos, searchNeighbors, query, n => (!viewIds || viewIds.has(n.id)) &&
      visibleEnAnio(n.anio ?? null, corte, ANIO_ACTUAL),
  ), [nodos, searchNeighbors, query, viewIds, corte, ANIO_ACTUAL]);
  const localSearchActive = !ai && !aiBusy && viewIds !== null && normalizarBusquedaGrafo(query).length >= 2;
  const showResults = localSearchActive && !filtrosOpen && resultsOpen;
  const searchFocus = useMemo(
    () => localSearchActive ? (directos.length ? directos : results.slice(0, 6).map(n => n.id)) : null,
    [localSearchActive, directos, results],
  );
  const quitarFiltrosBusqueda = () => {
    setPoderes({ anuncio: true, iniciativa: true, caso: true });
    setEstado('todos');
    setPeriodo(null);
    setHistoria(false);
    setPlaying(false);
    setAnio(ANIO_ACTUAL);
    setFiltrosOpen(false);
    setResultsOpen(true);
    searchRef.current?.focus();
  };

  const irA = (id: string) => {
    setQuery('');
    setResultsOpen(false);
    setTravel({ id, t: Date.now() });
  };

  const preguntar = async () => {
    const q = query.trim();
    if (corte !== null || periodo) return;
    if (q.length < 3 || aiBusy) return;
    const request = new AbortController();
    requestRef.current?.abort();
    requestRef.current = request;
    setResultsOpen(false);
    setAiBusy(true);
    try {
      const r = await fetch('/api/grafo/buscar', {
        method: 'POST', signal: request.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q, lang: 'en' }),
      });
      const d = await r.json();
      if (request.signal.aborted) return;
      if (!r.ok) {
        setAi({ respuesta: d?.error ?? 'The search is unavailable right now.', nodos: [] });
        setSpotlight(null);
      } else {
        setAi({ respuesta: d.respuesta, nodos: d.nodos ?? [] });
        setSpotlight((d.nodos ?? []).map((n: { id: string }) => n.id));
      }
    } catch {
      if (request.signal.aborted) return;
      setAi({ respuesta: 'Could not reach the search.', nodos: [] });
    } finally {
      if (requestRef.current === request) { requestRef.current = null; setAiBusy(false); }
    }
  };

  const limpiarAi = () => { requestRef.current?.abort(); requestRef.current = null; setAiBusy(false); setAi(null); setSpotlight(null); };

  useEffect(() => {
    if (corte !== null || periodo) limpiarAi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corte, periodo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.tagName === 'INPUT';
      if (e.key === '/' && !typing) { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === 'Escape') { limpiarAi(); setQuery(''); setResultsOpen(false); setFiltrosOpen(false); searchRef.current?.blur(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydratedUrl || typeof window === 'undefined') return;
    const p = new URLSearchParams();
    if (query.trim()) p.set('q', query.trim());
    if (estado !== 'todos') p.set('estado', estado);
    const activos = (Object.keys(poderes) as (keyof PoderFilter)[]).filter((k) => poderes[k]);
    if (activos.length < 3 && activos.length > 0) p.set('tipo', activos.join(','));
    if (periodo) {
      p.set('desde', String(periodo.desde));
      p.set('hasta', String(periodo.hasta));
    }
    const qs = p.toString();
    const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', next);
  }, [hydratedUrl, query, estado, poderes, periodo]);

  const topHubs = useMemo(() => {
    return nodos
      .filter((n) => n.type === 'tema' || n.type === 'actor' || n.type === 'camara')
      .sort((a, b) => (searchNeighbors.get(b.id)?.size ?? 0) - (searchNeighbors.get(a.id)?.size ?? 0))
      .slice(0, 14);
  }, [nodos, searchNeighbors]);

  const PRESETS_MAPA_EN = ['deepfakes', 'Ley General de IA', 'copyright', 'SCJN', 'Coatlicue'];

  const togglePoder = (k: keyof PoderFilter) =>
    setPoderes((p) => ({ ...p, [k]: !p[k] }));

  const filterCount = Number(estado !== 'todos') + Number(Boolean(periodo)) + Object.values(poderes).filter(v => !v).length;
  const timelineCount = corte === null ? stats : acumuladoHasta(anio);

  return (
    <>
    <div data-testid="graph-stage" className="relative h-[calc(100dvh-4rem)] min-h-[560px] bg-[#0B1220] overflow-hidden">
      <div className="absolute inset-0">
        <GrafoEcosistema onStats={setStats} onNodes={setNodos} onSearchNeighbors={setSearchNeighbors} searchFocus={searchFocus} onViewIds={setViewIds} spotlight={spotlight} travel={travel} poderes={poderes} estado={estado} periodo={periodo} anio={corte} anioActual={ANIO_ACTUAL} locale="en" />
      </div>

      <div className="pointer-events-none absolute top-0 left-0 right-0 p-4 sm:p-8 bg-gradient-to-b from-[#0B1220]/95 via-[#0B1220]/55 to-transparent">
        <Link href="/en" className="pointer-events-auto inline-flex items-center gap-3 group">
          <span className="transition-transform duration-300 group-hover:rotate-[8deg]"><IrisMark /></span>
          <span className="flex flex-col leading-none">
            <span className="font-mono uppercase font-semibold" style={{ fontSize: 9.5, letterSpacing: '0.28em', color: T.cyan }}>Observatorio · v.2026</span>
            <span className="font-sans-tech uppercase" style={{ fontSize: 15, fontWeight: 600, color: T.text, letterSpacing: '0.04em' }}>AI Mexico</span>
          </span>
        </Link>

        <h1 className="font-serif-display mt-3" style={{ fontSize: 'clamp(21px, 6vw, 46px)', lineHeight: 0.98, letterSpacing: '-0.03em', fontWeight: 500, color: T.text, maxWidth: 720 }}>
          {'AI in '}
          <span style={{ fontStyle: 'italic', fontWeight: 400,
            background: `linear-gradient(135deg, ${T.cyan} 0%, ${T.blue} 50%, ${T.violet} 100%)`,
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Mexico
          </span>
          , on a living map.
        </h1>
        <p className="font-mono uppercase mt-2" style={{ fontSize: 10, letterSpacing: '0.18em', color: T.body }}>
          Citizen watchdog on AI in the Mexican state · real data
        </p>
        <p className="hidden sm:block text-slate-300/90 text-xs sm:text-sm mt-1.5 max-w-2xl">
          Each dot represents a record, topic, person or organization. Hover for connections; click to open its note.
        </p>

        <div className="mt-4 max-w-2xl pointer-events-auto relative">
          <div className="flex items-center gap-2 rounded-2xl border border-cyan-500/40 bg-slate-900/95 px-4 py-1 shadow-[0_0_36px_rgba(61,224,255,0.18)] backdrop-blur focus-within:border-cyan-400/80 focus-within:shadow-[0_0_44px_rgba(61,224,255,0.32)]">
            <span className="text-cyan-300 text-base" aria-hidden>✨</span>
            <input
              ref={searchRef}
              data-testid="grafo-buscar"
              value={query}
              aria-label="Search the map"
              aria-controls="graph-search-results"
              onFocus={() => { setFiltrosOpen(false); setResultsOpen(true); }}
              onChange={(e) => { setQuery(e.target.value); setResultsOpen(true); if (ai || aiBusy) limpiarAi(); }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'ArrowDown' || e.key === 'Enter') {
                  e.preventDefault();
                  if (!showResults) { setResultsOpen(true); return; }
                  const first = searchResultsRef.current?.querySelector<HTMLElement>('[data-graph-suggestion]');
                  if (e.key === 'ArrowDown') first?.focus();
                  else first?.click();
                }
              }}
              placeholder="Search the map: deepfakes, cases, bills…"
              className="w-full bg-transparent py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {corte !== null && (
              <span className="shrink-0 font-mono text-[11px] uppercase text-amber-300/80" title="The AI answers about the present">
                🕰 {anio}
              </span>
            )}
            {corte === null && !periodo && (
            <button
              onClick={preguntar}
              data-testid="grafo-preguntar"
              className="shrink-0 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-transform hover:scale-105 disabled:opacity-50"
              disabled={aiBusy || query.trim().length < 3}
            >
              {aiBusy ? '…' : 'Ask'}
            </button>
            )}
          </div>


        </div>

        <div className="mt-2 flex max-w-2xl flex-wrap items-center gap-1.5 pointer-events-auto">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Explore:</span>
          {PRESETS_MAPA_EN.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setQuery(preset);
                setResultsOpen(true);
                if (ai || aiBusy) limpiarAi();
              }}
              className="rounded-full border border-slate-700/90 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>

        <div ref={filtrosRef} className="relative mt-2 flex max-w-2xl flex-wrap items-center gap-2 pointer-events-auto">
          <button type="button" data-testid="filtros-toggle" aria-expanded={filtrosOpen} aria-controls="graph-filter-panel"
            onClick={() => { setHubsOpen(false); setFiltrosOpen(open => !open); }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/95 px-3 text-xs text-slate-100 transition-colors hover:border-cyan-400 focus-visible:outline-2 focus-visible:outline-cyan-300">
            Filters{filterCount > 0 && <span className="rounded-full bg-cyan-300 px-1.5 text-[10px] font-semibold text-slate-950">{filterCount}</span>}
            <span aria-hidden="true" className="text-slate-400">{filtrosOpen ? '▴' : '▾'}</span>
          </button>
          {topHubs.length > 0 && (
            <button
              type="button"
              aria-expanded={hubsOpen}
              onClick={() => { setFiltrosOpen(false); setHubsOpen((o) => !o); }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/95 px-3 text-xs text-slate-100 transition-colors hover:border-cyan-400"
            >
              Key hubs ({topHubs.length})
              <span aria-hidden="true" className="text-slate-400">{hubsOpen ? '▴' : '▾'}</span>
            </button>
          )}
          <Link href="/en/grafo/tabla" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/95 px-3 text-xs text-slate-100 transition-colors hover:border-cyan-400 focus-visible:outline-2 focus-visible:outline-cyan-300">
            View table <span aria-hidden="true">↗</span>
          </Link>

          {hubsOpen && (
            <section aria-label="Key hubs on the map" className="absolute inset-x-0 top-full z-50 mt-2 max-h-[42dvh] max-w-lg overflow-y-auto rounded-2xl border border-slate-600 bg-slate-900/95 p-3.5 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Most connected hubs</h2>
                <button type="button" onClick={() => setHubsOpen(false)} className="text-slate-400 hover:text-white px-2">×</button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topHubs.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => { setHubsOpen(false); irA(h.id); }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-100 hover:border-cyan-400"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ background: PODER_COLOR[h.type] ?? '#94a3b8' }} />
                    {h.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {filtrosOpen && (
            <section id="graph-filter-panel" aria-label="Filter the map" className="absolute inset-x-0 top-full z-50 mt-2 max-h-[43dvh] max-w-lg space-y-3 overflow-y-auto overscroll-contain rounded-2xl border border-slate-600 bg-slate-900 p-3 shadow-xl sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100">Filter the map</h2>
                <button type="button" aria-label="Close filters" onClick={() => { setFiltrosOpen(false); filtrosRef.current?.querySelector('button')?.focus(); }}
                  className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-slate-700 text-slate-200 hover:text-white">×</button>
              </div>
              <fieldset className="flex flex-wrap items-center gap-2">
                <legend className="mb-1.5 text-xs font-medium text-slate-300">Record type</legend>
          {PODER_META.map((p) => {
            const on = poderes[p.key];
            const fuente = corte !== null ? acumuladoHasta(anio) : periodo ? sumaPeriodo(periodo) : stats;
            const count = fuente
              ? p.key === 'anuncio' ? fuente.anuncios : p.key === 'iniciativa' ? fuente.iniciativas : fuente.casos
              : null;
            return (
              <button
                key={p.key}
                data-testid={`f-${p.key}`}
                onClick={() => togglePoder(p.key)}
                aria-pressed={on}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs backdrop-blur transition-all ${
                  on
                    ? 'border-slate-500/80 bg-slate-800/80 text-slate-100'
                    : 'border-slate-800 bg-slate-900/40 text-slate-500 line-through'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: on ? p.color : '#475569' }} />
                {p.label}
                {count !== null && viewIds && <span className="text-slate-300 tabular-nums" data-testid={`map-count-${p.key}`}>{visible[p.key]}/{count}</span>}
              </button>
            );
          })}

          {stats && viewIds && <span data-testid="map-count-explainer" className="rounded-full border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200" title="On map / in catalog for this date range. Some announcements have no links.">Map / catalog<span className="sr-only">. On map / in catalog for this date range. Some announcements have no links.</span></span>}

              </fieldset>
              <fieldset className="flex flex-wrap gap-1" disabled={historia}>
                <legend className="mb-1.5 text-xs font-medium text-slate-300">Status</legend>
            {ESTADOS.map((e) => (
              <button
                key={e.key}
                data-testid={`f-estado-${e.key}`}
                aria-pressed={estado === e.key}
                disabled={historia}
                title={historia ? 'In History mode only the current status exists' : undefined}
                onClick={() => setEstado(e.key)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                  estado === e.key ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {e.label}
              </button>
            ))}
              </fieldset>
              {ANIOS.length > 0 && (
                <fieldset disabled={historia} className="flex flex-wrap items-end gap-2 disabled:opacity-60">
                  <legend className="mb-1.5 text-xs font-medium text-slate-300" data-testid="f-periodo">Period{periodo && <span className="ml-2 tabular-nums">{periodo.desde}–{periodo.hasta}</span>}</legend>
                  <label className="flex flex-col gap-0.5 text-xs text-slate-300">From
                    <select data-testid="periodo-desde" value={periodo?.desde ?? ANIOS[0]} onChange={e => setDesde(Number(e.target.value))}
                      className="min-h-10 rounded-lg border border-slate-600 bg-slate-800 px-2 text-sm text-white">
                      {ANIOS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-0.5 text-xs text-slate-300">To
                    <select data-testid="periodo-hasta" value={periodo?.hasta ?? ANIOS[ANIOS.length - 1]} onChange={e => setHasta(Number(e.target.value))}
                      className="min-h-10 rounded-lg border border-slate-600 bg-slate-800 px-2 text-sm text-white">
                      {ANIOS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </label>
                  {periodo && <button type="button" onClick={() => setPeriodo(null)} className="min-h-10 rounded px-2 text-xs text-cyan-200 underline">All years</button>}
                </fieldset>
              )}
              {historia && <p className="text-xs text-amber-200">History controls the time range.</p>}
            </section>
          )}
        </div>
        <div ref={searchResultsRef} id="graph-search-results" className="mt-2 max-w-2xl pointer-events-none [&>*]:pointer-events-auto">
          {showResults && <GrafoResultados results={results} hidden={ocultos} locale="en" cutoff={corte}
            onClear={quitarFiltrosBusqueda} onClose={() => setResultsOpen(false)} onSelect={irA} />}

          {!filtrosOpen && (aiBusy || ai) && (
            <div className="max-h-[29dvh] overflow-auto overscroll-contain rounded-xl border border-cyan-800/50 bg-slate-900/95 p-3 backdrop-blur">
              {aiBusy ? (
                <div role="status" className="flex items-center gap-2 text-xs text-cyan-200">
                  <span className="h-3 w-3 animate-spin rounded-full border border-cyan-400 border-t-transparent" />
                  Looking up records…
                  <button type="button" className="ml-auto rounded px-2 py-1 underline" onClick={() => { limpiarAi(); setResultsOpen(true); }}>Cancel</button>
                </div>
              ) : ai && (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">✨ Answer from the map</div>
                    <button onClick={() => { limpiarAi(); setResultsOpen(true); }} aria-label="Close" className="rounded px-1 text-slate-400 hover:text-slate-100">✕</button>
                  </div>
                  <p role="status" className="mt-1 text-xs leading-relaxed text-slate-200">{ai.respuesta}</p>
                  {ai.nodos.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ai.nodos.filter(n => !viewIds || viewIds.has(n.id)).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => irA(n.id)}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-800/60 px-2 py-0.5 text-[11px] text-slate-200 hover:border-cyan-500/50"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: PODER_COLOR[n.type] ?? '#94a3b8' }} />
                          <span className="truncate">{n.label.slice(0, 40)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {stats?.anual && Object.keys(stats.anual.porAnio).length > 0 && (
        <section aria-label="Timeline" data-testid="graph-history-dock" className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 mx-auto max-w-[29rem] rounded-xl border border-slate-600 bg-slate-900/95 px-3 py-1.5 text-slate-100 shadow-lg sm:max-w-[min(34rem,calc(100%-15rem))]">
          <div className="flex items-center gap-2">
            <button type="button" data-testid="historia-toggle" aria-pressed={historia} title={historia ? 'Exit history' : 'History'}
              onClick={() => (historia ? cerrarHistoria() : abrirHistoria())}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md px-1 text-xs font-semibold text-amber-200 hover:text-amber-50 sm:px-2">
              <span aria-hidden="true">◷</span> History {historia && <span aria-hidden="true">×</span>}
            </button>
            <span className="shrink-0 text-[10px] tabular-nums text-slate-400" aria-hidden="true">{PLAYBACK_INICIO}</span>
            <input type="range" data-testid="historia-slider" aria-label="Historical cutoff year" min={PLAYBACK_INICIO} max={ANIO_ACTUAL}
              value={historia ? anio : ANIO_ACTUAL} aria-valuetext={!historia || corte === null ? 'Today' : String(anio)}
              onChange={e => { if (!historia) abrirHistoria(); setPlaying(false); setAnio(Number(e.target.value)); }}
              className="min-h-9 min-w-0 flex-1 accent-amber-300" />
            <output className="min-w-8 shrink-0 text-right text-xs font-semibold tabular-nums text-amber-200">{!historia || corte === null ? 'Today' : anio}</output>
          </div>
          {historia && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-700/80 py-1 text-xs">
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" data-testid="historia-play"
                  aria-label={playing ? 'Pause timeline' : 'Play timeline'} disabled={reducedMotion}
                  title={reducedMotion ? 'Reduced motion is on. Use the previous and next year buttons.' : undefined}
                  onClick={() => (playing ? setPlaying(false) : play())}
                  className="h-9 w-9 rounded-full bg-amber-300 text-sm font-semibold text-slate-950 disabled:opacity-40">
                  {playing ? '⏸' : '▶'}
                </button>
                <button type="button" aria-label="Previous year" disabled={anio <= PLAYBACK_INICIO}
                  onClick={() => { setPlaying(false); setAnio(y => Math.max(PLAYBACK_INICIO, y - 1)); }}
                  className="h-9 w-9 rounded-full border border-slate-600 text-sm text-slate-200 disabled:opacity-40">‹</button>
                <button type="button" aria-label="Next year" disabled={anio >= ANIO_ACTUAL}
                  onClick={() => { setPlaying(false); setAnio(y => Math.min(ANIO_ACTUAL, y + 1)); }}
                  className="h-9 w-9 rounded-full border border-slate-600 text-sm text-slate-200 disabled:opacity-40">›</button>
              </div>
              {timelineCount && (
                <p title="Catalog through this year" className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-slate-300">
                  <span><b className="text-cyan-200">{timelineCount.anuncios}</b> announcements</span>
                  <span><b className="text-blue-200">{timelineCount.iniciativas}</b> bills</span>
                  <span><b className="text-violet-200">{timelineCount.casos}</b> cases</span>
                </p>
              )}
              {corte !== null && anioVacio(anio) && <p className="w-full pb-1 text-[10px] text-amber-200">No new records in {anio}</p>}
              {corte === null && stats.anual && (stats.anual.sinFecha.anuncios + stats.anual.sinFecha.iniciativas + stats.anual.sinFecha.casos) > 0 && (
                <p className="w-full pb-1 text-[10px] text-slate-300">
                  {stats.anual.sinFecha.anuncios + stats.anual.sinFecha.iniciativas + stats.anual.sinFecha.casos} undated (outside the timeline)
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
    <div className="border-t border-slate-700 bg-[#0B1220] px-4 py-3 text-slate-200 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <details className="max-w-full text-xs">
          <summary className="cursor-pointer py-1 font-medium text-slate-100">Map legend</summary>
          <div className="mt-2 grid gap-x-5 gap-y-1 sm:grid-cols-2">
        <Leg color="#22d3ee" t="Announcement from any sector" />
        <Leg color="#7ea2ff" t="Bill / chamber (Legislative)" />
        <Leg color="#c084fc" t="Precedent (Judicial)" />
        <Leg color="#34d399" t="Topic — bridge between branches" />
        <Leg color="#fbbf24" t="Key person — politician, judge, plaintiff" />
        <Leg color="#94a3b8" t="Agency / actor" />
        <Leg color="#f59e0b" t="Private sector — companies, clusters" />
        <Leg color="#f472b6" t="Academia — universities, research centers" />
        <div className="mt-1 text-[11px] text-slate-300">Color = origin / type · ring = new · dim = inactive · click = note</div>

          </div>
        </details>
        <nav aria-label="More from the Observatory" className="flex flex-wrap gap-x-5 gap-y-2 py-1 text-xs text-cyan-200">
          <Link href="/en/mapa-vivo" className="underline decoration-slate-500 underline-offset-4">3D living map</Link>
          <Link href="/en/informe-2026" className="underline decoration-slate-500 underline-offset-4">2026 report</Link>
        </nav>
      </div>
    </div>
    </>

  );
}

function Leg({ color, t }: { color: string; t: string }) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-slate-300 leading-relaxed">
      <span className="h-2 w-2 rounded-full shrink-0" style={{ background: color }} />
      {t}
    </div>
  );
}
