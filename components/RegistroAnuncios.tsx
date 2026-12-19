'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Download, Search, X, Clock } from 'lucide-react';
import AnuncioImagen from '@/components/AnuncioImagen';
import FlujosAnuncios, { type VariableAnuncios } from '@/components/FlujosAnuncios';
import NivelConfianzaBadge from '@/components/NivelConfianzaBadge';
import NivelConfianzaBadgeEn from '@/components/NivelConfianzaBadgeEn';
import {
  ambitoAnuncio,
  ambitoKeys,
  periodoPresentacion,
  unidadesAnuncio,
  type AnuncioFlujoInput,
  type AmbitoFlujo,
  type SeguimientoFlujo,
} from '@/lib/anuncios-flujo';
import { type StatusAnuncio } from '@/lib/estados';
import { nivelConfianza } from '@/lib/nivelConfianza';
import { evaluarPlazo } from '@/lib/plazo-verificacion';

export interface AnuncioRegistro extends AnuncioFlujoInput {
  id: string;
  folio?: string;
  titulo: string;
  descripcion: string;
  fechaAnuncio: string;
  responsable?: string | null;
  dependencia: string;
  status: string;
  imagen?: string;
  fuentes?: Array<{ url?: string }>;
  ultimaVerificacionAt?: string;
}

type Stats = Record<
  'total' | 'operando' | 'enDesarrollo' | 'prometido' | 'incumplido' | 'concluido' | 'abandonado' | 'sinClasificar',
  number
>;
const estados = {
  operando: ['operando', 'operando', 'Operando', 'Operating', 'text-emerald-800', 'bg-emerald-600'],
  en_desarrollo: ['en_desarrollo', 'enDesarrollo', 'En desarrollo', 'In development', 'text-blue-800', 'bg-blue-600'],
  prometido: ['prometido', 'prometido', 'Prometido', 'Promised', 'text-slate-700', 'bg-slate-400'],
  incumplido: ['incumplido', 'incumplido', 'Incumplido', 'Unfulfilled', 'text-red-800', 'bg-red-600'],
  concluido: ['concluido', 'concluido', 'Concluido', 'Completed', 'text-teal-800', 'bg-teal-600'],
  abandonado: ['abandonado', 'abandonado', 'Abandonado', 'Abandoned', 'text-slate-800', 'bg-slate-600'],
  sin_clasificar: ['sin_clasificar', 'sinClasificar', 'Sin clasificar', 'Unclassified', 'text-amber-800', 'bg-amber-600'],
} as const satisfies Record<StatusAnuncio | 'sin_clasificar', readonly [string, keyof Stats, string, string, string, string]>;
const estado = (value: string) =>
  Object.hasOwn(estados, value) ? estados[value as keyof typeof estados] : estados.sin_clasificar;

const emptyStatus = (): Record<SeguimientoFlujo, number> => ({
  realizado: 0,
  abierto: 0,
  retrasado: 0,
  plazo: 0,
  sin_novedades: 0,
  abandonado: 0,
  sin_clasificar: 0,
});

const AMBITO_LABEL: Record<AmbitoFlujo, { es: string; en: string }> = {
  federal: { es: 'Federal', en: 'Federal' },
  local: { es: 'Estatal / Municipal', en: 'State / Local' },
  nacional: { es: 'Institución nacional autónoma', en: 'National autonomous body' },
  mixto: { es: 'Mixto (federal + local)', en: 'Mixed (federal + local)' },
  sin_clasificar: { es: 'Otro / sin clasificar', en: 'Other / unclassified' },
};

export default function RegistroAnuncios({
  anuncios,
  stats,
  loading,
  error,
  locale,
}: {
  anuncios: AnuncioRegistro[];
  stats: Stats;
  loading: boolean;
  error: string | null;
  locale: 'es' | 'en';
}) {
  const [filter, setFilter] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [filtroDependencia, setFiltroDependencia] = useState('todas');
  const [filtroAmbito, setFiltroAmbito] = useState<'todos' | AmbitoFlujo>('todos');
  const [filtroConfianza, setFiltroConfianza] = useState<'todos' | 'oficial' | 'documentada'>('todos');
  const [grouped, setGrouped] = useState(true);
  const [variable, setVariable] = useState<VariableAnuncios>('anio');
  const [periodo, setPeriodo] = useState<string | null>(null);
  const [estadoFlujo, setEstadoFlujo] = useState<SeguimientoFlujo | null>(null);
  const [ambitoFlujo, setAmbitoFlujo] = useState<AmbitoFlujo | null>(null);
  const [corte] = useState(Date.now);

  // Hidratar filtros desde query params (?status=operando&dependencia=...&q=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    const st = p.get('status');
    if (st && (st === 'todos' || Object.hasOwn(estados, st))) setFilter(st);
    const dep = p.get('dependencia');
    if (dep) setFiltroDependencia(dep);
    const q = p.get('q');
    if (q) setBusqueda(q);
    const amb = p.get('ambito') as AmbitoFlujo | null;
    if (amb && ambitoKeys.includes(amb)) setFiltroAmbito(amb);
    const conf = p.get('confianza');
    if (conf === 'oficial' || conf === 'documentada') setFiltroConfianza(conf);
  }, []);

  const dependencias = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of anuncios) {
      const d = (a.dependencia || '').trim();
      if (d) counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
  }, [anuncios]);

  const units = useMemo(() => unidadesAnuncio(anuncios, corte, grouped), [anuncios, corte, grouped]);
  const status = emptyStatus();
  const scopes = { federal: 0, local: 0, nacional: 0, mixto: 0, sin_clasificar: 0 };
  const cross = Object.fromEntries(ambitoKeys.map((key) => [key, emptyStatus()])) as Record<AmbitoFlujo, typeof status>;
  const periodoCross: Record<string, typeof status> = {};
  for (const unit of units) {
    if (variable !== 'ambito') {
      const key = periodoPresentacion(unit.presentacion, variable);
      periodoCross[key] ??= emptyStatus();
      periodoCross[key][unit.seguimiento]++;
    }
    status[unit.seguimiento]++;
    scopes[unit.ambito]++;
    cross[unit.ambito][unit.seguimiento]++;
  }
  const graphFilter = Boolean(estadoFlujo || ambitoFlujo || periodo);
  const graphIds = graphFilter
    ? new Set(
        units
          .filter(
            (u) =>
              (!estadoFlujo || u.seguimiento === estadoFlujo) &&
              (!ambitoFlujo || u.ambito === ambitoFlujo) &&
              (!periodo || (variable !== 'ambito' && periodoPresentacion(u.presentacion, variable) === periodo))
          )
          .flatMap((u) => u.ids)
      )
    : null;

  const id = useId();
  const en = locale === 'en';
  const linkPrefix = en ? '/en' : '';
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(en ? 'en-US' : 'es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }),
    [en]
  );

  // Base filtrada por búsqueda, dependencia, ámbito, confianza y diagrama (sin status)
  const baseFiltrada = useMemo(() => {
    const qNorm = busqueda
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return anuncios.filter((item) => {
      if (graphIds && !graphIds.has(item.id)) return false;
      if (filtroDependencia !== 'todas' && (item.dependencia || '').trim() !== filtroDependencia) return false;
      if (filtroAmbito !== 'todos' && ambitoAnuncio(item) !== filtroAmbito) return false;
      if (filtroConfianza !== 'todos' && nivelConfianza(item) !== filtroConfianza) return false;
      if (qNorm) {
        const hay = `${item.titulo || ''} ${item.dependencia || ''} ${item.responsable || ''} ${item.descripcion || ''} ${item.folio || ''}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
  }, [anuncios, graphIds, filtroDependencia, filtroAmbito, filtroConfianza, busqueda]);

  const rows = useMemo(
    () => baseFiltrada.filter((item) => filter === 'todos' || estado(item.status)[0] === filter),
    [baseFiltrada, filter]
  );

  const hayFiltrosExtra =
    Boolean(busqueda.trim()) ||
    filtroDependencia !== 'todas' ||
    filtroAmbito !== 'todos' ||
    filtroConfianza !== 'todos' ||
    graphFilter;

  const statusCounts = useMemo(() => {
    if (!hayFiltrosExtra) return stats;
    return {
      total: baseFiltrada.length,
      operando: baseFiltrada.filter((a) => a.status === 'operando').length,
      enDesarrollo: baseFiltrada.filter((a) => a.status === 'en_desarrollo').length,
      prometido: baseFiltrada.filter((a) => a.status === 'prometido').length,
      incumplido: baseFiltrada.filter((a) => a.status === 'incumplido').length,
      concluido: baseFiltrada.filter((a) => a.status === 'concluido').length,
      abandonado: baseFiltrada.filter((a) => a.status === 'abandonado').length,
      sinClasificar: baseFiltrada.filter((a) => !Object.hasOwn(estados, a.status)).length,
    };
  }, [hayFiltrosExtra, stats, baseFiltrada]);

  const onEstado = (v: SeguimientoFlujo | null) => {
    setEstadoFlujo(v);
    setFilter('todos');
  };
  const onAmbito = (v: AmbitoFlujo | null) => {
    setAmbitoFlujo(v);
    setFilter('todos');
  };
  const onVariable = (v: VariableAnuncios) => {
    if (v !== variable) setPeriodo(null);
    setVariable(v);
  };
  const onPeriodo = (v: string | null) => {
    setPeriodo(v);
    setFilter('todos');
  };
  const clearFlow = () => {
    setEstadoFlujo(null);
    setAmbitoFlujo(null);
    setPeriodo(null);
  };
  const clearAll = () => {
    clearFlow();
    setFilter('todos');
    setBusqueda('');
    setFiltroDependencia('todas');
    setFiltroAmbito('todos');
    setFiltroConfianza('todos');
  };
  const onGroup = (v: boolean) => {
    if (v === grouped) return;
    setGrouped(v);
    clearFlow();
    setFilter('todos');
  };

  return (
    <section id="tracker" aria-labelledby={id + '-title'} className="scroll-mt-24 border-t border-slate-200 bg-white px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-800">
              {en ? 'Public-sector tracker' : 'Seguimiento público'}
            </p>
            <h2 id={id + '-title'} className="font-serif-display text-[clamp(2.2rem,5vw,3.7rem)] leading-[1.02] text-slate-950">
              {en ? 'AI announcements' : 'Anuncios de IA'}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {en
                ? 'What public institutions announced and where each commitment stands.'
                : 'Qué anunciaron las instituciones públicas y en qué va cada compromiso.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/api/export?coleccion=anuncios"
              download
              className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-blue-800 underline-offset-4 hover:underline"
            >
              <Download size={14} aria-hidden="true" />
              CSV
            </a>
            <a
              href="/api/export?coleccion=anuncios&formato=json"
              download
              className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-blue-800 underline-offset-4 hover:underline"
            >
              <Download size={14} aria-hidden="true" />
              JSON
            </a>
          </div>
        </div>

        {!loading && !error && (
          <FlujosAnuncios
            locale={locale}
            total={units.length}
            rawTotal={anuncios.length}
            grouped={grouped}
            setGrouped={onGroup}
            status={status}
            scopes={scopes}
            cross={cross}
            periodoCross={periodoCross}
            variable={variable}
            onVariable={onVariable}
            periodo={periodo}
            onPeriodo={onPeriodo}
            estado={estadoFlujo}
            ambito={ambitoFlujo}
            onEstado={onEstado}
            onAmbito={onAmbito}
          />
        )}

        {/* Buscador + filtros de dependencia, ámbito y fuente */}
        {!loading && !error && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="relative lg:col-span-5">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={
                  en
                    ? 'Search announcement, agency, project, or file no.…'
                    : 'Buscar anuncio, dependencia, proyecto o folio…'
                }
                aria-label={en ? 'Search public announcements' : 'Buscar anuncios públicos'}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  aria-label={en ? 'Clear search' : 'Limpiar búsqueda'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="lg:col-span-3">
              <select
                value={filtroDependencia}
                onChange={(e) => setFiltroDependencia(e.target.value)}
                aria-label={en ? 'Filter by agency' : 'Filtrar por dependencia'}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                <option value="todas">{en ? 'All institutions' : 'Todas las dependencias'}</option>
                {dependencias.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.n})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filtroAmbito}
                onChange={(e) => setFiltroAmbito(e.target.value as 'todos' | AmbitoFlujo)}
                aria-label={en ? 'Filter by scope' : 'Filtrar por ámbito'}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                <option value="todos">{en ? 'All scopes' : 'Todos los ámbitos'}</option>
                {ambitoKeys.map((k) => (
                  <option key={k} value={k}>
                    {en ? AMBITO_LABEL[k].en : AMBITO_LABEL[k].es}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filtroConfianza}
                onChange={(e) => setFiltroConfianza(e.target.value as 'todos' | 'oficial' | 'documentada')}
                aria-label={en ? 'Filter by source confidence' : 'Filtrar por nivel de fuente'}
                className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800"
              >
                <option value="todos">{en ? 'All sources' : 'Todas las fuentes'}</option>
                <option value="oficial">{en ? 'Official source' : 'Fuente oficial'}</option>
                <option value="documentada">{en ? 'Documented (press)' : 'Documentada (prensa)'}</option>
              </select>
            </div>
          </div>
        )}

        {hayFiltrosExtra && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-700">
            <span role="status">
              {en
                ? `Showing ${rows.length} of ${anuncios.length} announcements`
                : `Mostrando ${rows.length} de ${anuncios.length} anuncios`}
            </span>
            <button type="button" className="text-blue-800 underline underline-offset-4" onClick={clearAll}>
              {en ? 'Clear all filters' : 'Quitar todos los filtros'}
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="mt-4 border-y border-slate-200 py-3">
            <fieldset className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
              <legend className="sr-only">{en ? 'Filter by status' : 'Filtrar por estado'}</legend>
              <Filter
                checked={filter === 'todos'}
                name={id}
                value="todos"
                onChange={setFilter}
                label={en ? 'All' : 'Todos'}
                count={statusCounts.total}
              />
              {Object.values(estados)
                .filter((entry) => stats[entry[1]] > 0)
                .map(([value, stat, es, english, , dot]) => (
                  <Filter
                    key={value}
                    checked={filter === value}
                    name={id}
                    value={value}
                    onChange={setFilter}
                    label={en ? english : es}
                    count={statusCounts[stat]}
                    dot={dot}
                  />
                ))}
            </fieldset>
          </div>
        )}

        {loading ? (
          <p role="status" className="py-10 text-slate-600">
            {en ? 'Loading the register…' : 'Cargando el registro…'}
          </p>
        ) : error ? (
          <div role="alert" className="py-8 text-slate-700">
            <p>{error}</p>
            <button
              type="button"
              className="mt-2 text-blue-800 underline underline-offset-4"
              onClick={() => window.location.reload()}
            >
              {en ? 'Try again' : 'Reintentar'}
            </button>
          </div>
        ) : (
          <>
            <p role="status" className="sr-only">
              {en ? `${rows.length} results` : `${rows.length} resultados`}
            </p>
            {rows.length === 0 ? (
              <p className="py-10 text-slate-600">
                {en ? 'No announcements match this filter.' : 'No hay anuncios con estos filtros.'}
              </p>
            ) : (
              <ul
                aria-label={en ? 'Announcement register' : 'Registro de anuncios'}
                className="divide-y divide-slate-200 border-b border-slate-200"
              >
                {rows.map((item, index) => {
                  const [, , es, english, color, dot] = estado(item.status);
                  const date = new Date(item.fechaAnuncio || '');
                  const hasDate = Number.isFinite(date.getTime());
                  const plazo = evaluarPlazo(item as unknown as Parameters<typeof evaluarPlazo>[0]);
                  const fechaProm = item.fechaPrometida ? new Date(item.fechaPrometida) : null;
                  const hasProm = Boolean(fechaProm && Number.isFinite(fechaProm.getTime()));

                  return (
                    <li
                      key={item.id}
                      className="grid grid-cols-1 items-start gap-x-6 gap-y-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(330px,0.95fr)]"
                    >
                      <div className="min-w-0">
                        <p className="mb-1.5 text-xs font-medium text-slate-600 flex flex-wrap items-center gap-2">
                          {hasDate ? (
                            <time dateTime={date.toISOString()}>{dateFormatter.format(date)}</time>
                          ) : en ? (
                            'Date not recorded'
                          ) : (
                            'Fecha no registrada'
                          )}
                          {item.folio && (
                            <span className="border-l border-slate-300 pl-2 font-mono">{item.folio}</span>
                          )}
                          {en ? (
                            <NivelConfianzaBadgeEn item={item} size="sm" />
                          ) : (
                            <NivelConfianzaBadge item={item} size="sm" />
                          )}
                        </p>
                        <h3 className="font-serif-display text-[clamp(1.16rem,2.4vw,1.65rem)] font-semibold leading-[1.16] break-words text-slate-950">
                          <Link
                            prefetch={false}
                            href={`${linkPrefix}/anuncio/${encodeURIComponent(item.id)}`}
                            className="decoration-1 underline-offset-4 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                          >
                            {item.titulo}{' '}
                            <ArrowUpRight className="inline align-baseline text-blue-800" size={13} aria-hidden="true" />
                          </Link>
                        </h3>
                        <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-600">
                          {item.dependencia?.trim() || (en ? 'Institution not listed' : 'Institución no indicada')}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${color}`}>
                            <span className={`size-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
                            {en ? english : es}
                          </span>
                          {hasProm && fechaProm && (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${
                                plazo.vencido
                                  ? 'bg-red-50 text-red-700 border-red-200 font-medium'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              <Clock size={11} />
                              {plazo.vencido
                                ? en
                                  ? `Target date elapsed (${dateFormatter.format(fechaProm)})`
                                  : `Plazo vencido (${dateFormatter.format(fechaProm)})`
                                : en
                                ? `Target: ${dateFormatter.format(fechaProm)}`
                                : `Meta: ${dateFormatter.format(fechaProm)}`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <AnuncioImagen item={item} locale={locale} eager={index < 3} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
        <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
          <span>{en ? 'Open datasets (CC-BY 4.0):' : 'Datos abiertos (CC-BY 4.0):'}</span>
          <a href="/api/export?coleccion=iniciativas" className="underline underline-offset-4">
            {en ? 'Legislation CSV' : 'Iniciativas CSV'}
          </a>
          <a href="/api/export?coleccion=iniciativas&formato=json" className="underline underline-offset-4">
            {en ? 'Legislation JSON' : 'Iniciativas JSON'}
          </a>
          <a href="/api/export?coleccion=casos" className="underline underline-offset-4">
            {en ? 'Cases CSV' : 'Casos CSV'}
          </a>
          <a href="/api/export?coleccion=casos&formato=json" className="underline underline-offset-4">
            {en ? 'Cases JSON' : 'Casos JSON'}
          </a>
          <a href="/rss.xml" className="underline underline-offset-4">
            RSS
          </a>
        </p>
      </div>
    </section>
  );
}

function Filter({
  checked,
  name,
  value,
  onChange,
  label,
  count,
  dot,
}: {
  checked: boolean;
  name: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  count: number;
  dot?: string;
}) {
  return (
    <label className="relative cursor-pointer">
      <input
        className="peer sr-only"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      <span className="inline-flex min-h-8 items-center gap-1.5 border-b-2 border-transparent px-0.5 text-sm text-slate-700 hover:text-blue-900 peer-checked:border-blue-800 peer-checked:font-semibold peer-checked:text-blue-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
        {dot && <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />}
        {label} <span className="tabular-nums">{count}</span>
      </span>
    </label>
  );
}
