'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import AnuncioImagen from '@/components/AnuncioImagen';
import FlujosAnuncios, { type VariableAnuncios } from '@/components/FlujosAnuncios';
import { ambitoKeys, periodoPresentacion, unidadesAnuncio, type AnuncioFlujoInput, type AmbitoFlujo, type SeguimientoFlujo } from '@/lib/anuncios-flujo';
import { type StatusAnuncio } from '@/lib/estados';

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
}

type Stats = Record<'total' | 'operando' | 'enDesarrollo' | 'prometido' | 'incumplido' | 'concluido' | 'abandonado' | 'sinClasificar', number>;
const estados = {
  operando: ['operando', 'operando', 'Operando', 'Operating', 'text-emerald-800', 'bg-emerald-600'],
  en_desarrollo: ['en_desarrollo', 'enDesarrollo', 'En desarrollo', 'In development', 'text-blue-800', 'bg-blue-600'],
  prometido: ['prometido', 'prometido', 'Prometido', 'Promised', 'text-slate-700', 'bg-slate-400'],
  incumplido: ['incumplido', 'incumplido', 'Incumplido', 'Unfulfilled', 'text-red-800', 'bg-red-600'],
  concluido: ['concluido', 'concluido', 'Concluido', 'Completed', 'text-teal-800', 'bg-teal-600'],
  abandonado: ['abandonado', 'abandonado', 'Abandonado', 'Abandoned', 'text-slate-800', 'bg-slate-600'],
  sin_clasificar: ['sin_clasificar', 'sinClasificar', 'Sin clasificar', 'Unclassified', 'text-amber-800', 'bg-amber-600'],
} as const satisfies Record<StatusAnuncio | 'sin_clasificar', readonly [string, keyof Stats, string, string, string, string]>;
const estado = (value: string) => Object.hasOwn(estados, value)
  ? estados[value as keyof typeof estados]
  : estados.sin_clasificar;

const emptyStatus = (): Record<SeguimientoFlujo, number> => ({ realizado: 0, abierto: 0, retrasado: 0, plazo: 0, sin_novedades: 0, abandonado: 0, sin_clasificar: 0 });

export default function RegistroAnuncios({ anuncios, stats, loading, error, locale }: {
  anuncios: AnuncioRegistro[];
  stats: Stats;
  loading: boolean;
  error: string | null;
  locale: 'es' | 'en';
}) {
  const [filter, setFilter] = useState('todos');
  const [grouped, setGrouped] = useState(true);
  const [variable, setVariable] = useState<VariableAnuncios>('anio');
  const [periodo, setPeriodo] = useState<string | null>(null);
  const [estadoFlujo, setEstadoFlujo] = useState<SeguimientoFlujo | null>(null);
  const [ambitoFlujo, setAmbitoFlujo] = useState<AmbitoFlujo | null>(null);
  const [corte] = useState(Date.now);
  const units = useMemo(() => unidadesAnuncio(anuncios, corte, grouped), [anuncios, corte, grouped]);
  const status = emptyStatus();
  const scopes = { federal: 0, local: 0, nacional: 0, mixto: 0, sin_clasificar: 0 };
  const cross = Object.fromEntries(ambitoKeys.map(key => [key, emptyStatus()])) as Record<AmbitoFlujo, typeof status>;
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
  const graphIds = graphFilter ? new Set(units.filter(u =>
    (!estadoFlujo || u.seguimiento === estadoFlujo) && (!ambitoFlujo || u.ambito === ambitoFlujo) &&
    (!periodo || (variable !== 'ambito' && periodoPresentacion(u.presentacion, variable) === periodo))
  ).flatMap(u => u.ids)) : null;

  const id = useId();
  const en = locale === 'en';
  const linkPrefix = en ? '/en' : '';
  const dateFormatter = new Intl.DateTimeFormat(en ? 'en-US' : 'es-MX', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
  const rows = anuncios.filter(item => (!graphIds || graphIds.has(item.id)) &&
    (filter === 'todos' || estado(item.status)[0] === filter));
  const onEstado = (v: SeguimientoFlujo | null) => { setEstadoFlujo(v); setFilter('todos'); };
  const onAmbito = (v: AmbitoFlujo | null) => { setAmbitoFlujo(v); setFilter('todos'); };
  const onVariable = (v: VariableAnuncios) => { if (v !== variable) setPeriodo(null); setVariable(v); };
  const onPeriodo = (v: string | null) => { setPeriodo(v); setFilter('todos'); };
  const clearFlow = () => { setEstadoFlujo(null); setAmbitoFlujo(null); setPeriodo(null); };
  const onGroup = (v: boolean) => { if (v === grouped) return; setGrouped(v); clearFlow(); setFilter('todos'); };

  return (
    <section id="tracker" aria-labelledby={id + '-title'} className="scroll-mt-24 border-t border-slate-200 bg-white px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[.18em] text-blue-800">{en ? 'Public-sector tracker' : 'Seguimiento público'}</p>
            <h2 id={id + '-title'} className="font-serif-display text-[clamp(2.2rem,5vw,3.7rem)] leading-[1.02] text-slate-950">{en ? 'AI announcements' : 'Anuncios de IA'}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {en ? 'What public institutions announced and where each commitment stands.' : 'Qué anunciaron las instituciones públicas y en qué va cada compromiso.'}
            </p>
          </div>
          <a href="/api/export?coleccion=anuncios" className="mb-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-blue-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
            <Download size={15} aria-hidden="true" />{en ? 'Download CSV' : 'Descargar CSV'}
          </a>
        </div>
        {!loading && !error && (
          <FlujosAnuncios locale={locale} total={units.length} rawTotal={anuncios.length} grouped={grouped} setGrouped={onGroup}
            status={status} scopes={scopes} cross={cross} periodoCross={periodoCross} variable={variable} onVariable={onVariable} periodo={periodo} onPeriodo={onPeriodo} estado={estadoFlujo} ambito={ambitoFlujo} onEstado={onEstado} onAmbito={onAmbito} />
        )}
        {graphFilter && <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-700">
          <span role="status">{en ? `${rows.length} announcements match the graph selection` : `${rows.length} anuncios coinciden con la selección del diagrama`}</span>
          <button type="button" className="text-blue-800 underline underline-offset-4" onClick={() => { clearFlow(); setFilter('todos'); }}>
            {en ? 'Clear chart filters' : 'Quitar filtros de los diagramas'}
          </button>
        </div>}
        {!loading && !error && (
          <div className="mt-6 border-y border-slate-200 py-3">
            <fieldset className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
              <legend className="sr-only">{en ? 'Filter by status' : 'Filtrar por estado'}</legend>
              <Filter checked={filter === 'todos'} name={id} value="todos" onChange={setFilter} label={en ? 'All' : 'Todos'} count={stats.total} />
              {Object.values(estados).filter((entry) => stats[entry[1]] > 0).map(([value, stat, es, english, , dot]) => (
                <Filter key={value} checked={filter === value} name={id} value={value} onChange={setFilter} label={en ? english : es} count={stats[stat]} dot={dot} />
              ))}
            </fieldset>
          </div>
        )}
        {loading ? (
          <p role="status" className="py-10 text-slate-600">{en ? 'Loading the register…' : 'Cargando el registro…'}</p>
        ) : error ? (
          <div role="alert" className="py-8 text-slate-700">
            <p>{error}</p>
            <button type="button" className="mt-2 text-blue-800 underline underline-offset-4" onClick={() => window.location.reload()}>{en ? 'Try again' : 'Reintentar'}</button>
          </div>
        ) : (
          <>
            <p role="status" className="sr-only">{en ? `${rows.length} results` : `${rows.length} resultados`}</p>
            {rows.length === 0 ? (
              <p className="py-10 text-slate-600">{en ? 'No announcements in this view.' : 'No hay anuncios en esta vista.'}</p>
            ) : (
              <ul aria-label={en ? 'Announcement register' : 'Registro de anuncios'} className="divide-y divide-slate-200 border-b border-slate-200">
                {rows.map((item, index) => {
                  const [, , es, english, color, dot] = estado(item.status);
                  const date = new Date(item.fechaAnuncio || '');
                  const hasDate = Number.isFinite(date.getTime());
                  return (
                    <li key={item.id} className="grid grid-cols-1 items-start gap-x-6 gap-y-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(330px,0.95fr)]">
                      <div className="min-w-0">
                        <p className="mb-1.5 text-xs font-medium text-slate-600">
                          {hasDate ? <time dateTime={date.toISOString()}>{dateFormatter.format(date)}</time> : en ? 'Date not recorded' : 'Fecha no registrada'}
                          {item.folio && <span className="ml-2 hidden border-l border-slate-300 pl-2 font-mono sm:inline">{item.folio}</span>}
                        </p>
                        <h3 className="font-serif-display text-[clamp(1.16rem,2.4vw,1.65rem)] font-semibold leading-[1.16] break-words text-slate-950">
                          <Link prefetch={false} href={`${linkPrefix}/anuncio/${encodeURIComponent(item.id)}`} className="decoration-1 underline-offset-4 hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4">
                            {item.titulo} <ArrowUpRight className="inline align-baseline text-blue-800" size={13} aria-hidden="true" />
                          </Link>
                        </h3>
                        <p className="mt-1.5 break-words text-[13px] leading-snug text-slate-600">{item.dependencia?.trim() || (en ? 'Institution not listed' : 'Institución no indicada')}</p>
                        <p className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${color}`}>
                          <span className={`size-1.5 shrink-0 rounded-full ${dot}`} aria-hidden="true" />{en ? english : es}
                        </p>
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
          <span>{en ? 'Other open datasets:' : 'Otros datos abiertos:'}</span>
          <a href="/api/export?coleccion=iniciativas" className="underline underline-offset-4">{en ? 'Legislation CSV' : 'Iniciativas CSV'}</a>
          <a href="/api/export?coleccion=casos" className="underline underline-offset-4">{en ? 'Cases CSV' : 'Casos CSV'}</a>
        </p>
      </div>
    </section>
  );
}

function Filter({ checked, name, value, onChange, label, count, dot }: {
  checked: boolean; name: string; value: string; onChange: (value: string) => void;
  label: string; count: number; dot?: string;
}) {
  return (
    <label className="relative cursor-pointer">
      <input className="peer sr-only" type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      <span className="inline-flex min-h-8 items-center gap-1.5 border-b-2 border-transparent px-0.5 text-sm text-slate-700 hover:text-blue-900 peer-checked:border-blue-800 peer-checked:font-semibold peer-checked:text-blue-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
        {dot && <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />}
        {label} <span className="tabular-nums">{count}</span>
      </span>
    </label>
  );
}
