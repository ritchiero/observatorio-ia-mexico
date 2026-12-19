'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ZONA_FECHAS } from '@/lib/utils';
import {
  Gavel,
  FileText,
  Building,
  Search,
  Download,
  ExternalLink,
  BookOpen,
  X,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { criteriosDelCaso, CasoIA, Criterio, getTipoCriterio, urlSjfTesis } from '@/types/casos-ia';
import { TEMAS_IA_EN, MATERIAS_EN, TIPOS_CRITERIO_EN, getTipoCriterioEn } from '@/lib/i18n/labels-en';
import { fetchOverlayEn, type OverlayEn } from '@/lib/i18n/client';
import JudicialCatalogueHero from '@/components/JudicialCatalogueHero';
import { PrecedentCatalogueCard } from '@/components/PrecedentCards';
import precedentStyles from '@/components/precedent-cards.module.css';

type OverlayCasoEn = {
  nombre?: string;
  resumen?: string;
  hechos?: string;
  elementoIA?: string;
  subtema?: string;
  partes?: { actor?: string; demandado?: string; terceros?: string };
  trayectoria?: Array<{ tipo?: string; sentido?: string; resumen?: string }>;
  criterio?: { rubro?: string; texto?: string };
  criterios?: Array<{ rubro?: string; texto?: string }>;
};

function mergeCriterioEn(orig: Criterio, patch?: { rubro?: string; texto?: string }): Criterio {
  if (!patch) return orig;
  return {
    ...orig,
    rubro: patch.rubro ?? orig.rubro,
    texto: patch.texto ?? orig.texto,
  };
}

function aplicarOverlayCasoLista(casos: CasoIA[], overlay: OverlayEn): CasoIA[] {
  return casos.map((caso) => {
    const t = overlay[caso.id] as unknown as OverlayCasoEn | undefined;
    if (!t) return caso;
    return {
      ...caso,
      nombre: t.nombre ?? caso.nombre,
      resumen: t.resumen ?? caso.resumen,
      hechos: t.hechos ?? caso.hechos,
      elementoIA: t.elementoIA ?? caso.elementoIA,
      subtema: t.subtema ?? caso.subtema,
      partes: caso.partes
        ? {
            actor: t.partes?.actor ?? caso.partes.actor,
            demandado: t.partes?.demandado ?? caso.partes.demandado,
            terceros: t.partes?.terceros ?? caso.partes.terceros,
          }
        : caso.partes,
      trayectoria: (caso.trayectoria ?? []).map((inst, idx) => {
        const patch = t.trayectoria?.[idx];
        return patch
          ? {
              ...inst,
              tipo: patch.tipo ?? inst.tipo,
              sentido: patch.sentido ?? inst.sentido,
              resumen: patch.resumen ?? inst.resumen,
            }
          : inst;
      }),
      criterio: caso.criterio ? mergeCriterioEn(caso.criterio, t.criterio) : caso.criterio,
      criterios: caso.criterios?.map((c, idx) => mergeCriterioEn(c, t.criterios?.[idx])),
    };
  });
}

function organoDeCaso(caso: CasoIA): string {
  const txt = `${caso.tribunalActual || ''} ${criteriosDelCaso(caso)
    .map((c) => c.instanciaEmisora || '')
    .join(' ')}`.toLowerCase();
  if (/suprema corte|scjn|pleno de la scjn|primera sala|segunda sala/.test(txt)) return 'scjn';
  if (/tepjf|electoral|sala superior|sala regional|sala especializada/.test(txt)) return 'tepjf';
  if (/colegiado|pleno regional|juzgado de distrito|tribunal de circuito|pjf/.test(txt)) return 'pjf';
  if (/tfja|justicia administrativa|indautor|impi|administrativ/.test(txt)) return 'administrativo';
  return 'otro';
}

const ORGANOS_LABELS_EN: Record<string, string> = {
  scjn: 'SCJN (Supreme Court)',
  pjf: 'Federal Circuit / District Courts',
  tepjf: 'TEPJF (Electoral Court)',
  administrativo: 'TFJA / Administrative bodies',
  otro: 'Other / state courts',
};

export default function CasosIAPageEn() {
  const [casos, setCasos] = useState<CasoIA[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTema, setFiltroTema] = useState<string>('todos');
  const [filtroMateria, setFiltroMateria] = useState<string>('todos');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroOrgano, setFiltroOrgano] = useState<string>('todos');
  const [filtroTipoCriterio, setFiltroTipoCriterio] = useState<string>('todos');
  const [filtroCriterio, setFiltroCriterio] = useState<string>('todos');
  const [hydratedUrl, setHydratedUrl] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    if (p.get('q')) setBusqueda(p.get('q') || '');
    if (p.get('tema')) setFiltroTema(p.get('tema') || 'todos');
    if (p.get('materia')) setFiltroMateria(p.get('materia') || 'todos');
    if (p.get('estado')) setFiltroEstado(p.get('estado') || 'todos');
    if (p.get('organo')) setFiltroOrgano(p.get('organo') || 'todos');
    if (p.get('criterio')) setFiltroCriterio(p.get('criterio') || 'todos');
    if (p.get('tipo')) setFiltroTipoCriterio(p.get('tipo') || 'todos');
    setHydratedUrl(true);
  }, []);

  useEffect(() => {
    if (!hydratedUrl || typeof window === 'undefined') return;
    const p = new URLSearchParams();
    if (busqueda.trim()) p.set('q', busqueda.trim());
    if (filtroTema !== 'todos') p.set('tema', filtroTema);
    if (filtroMateria !== 'todos') p.set('materia', filtroMateria);
    if (filtroEstado !== 'todos') p.set('estado', filtroEstado);
    if (filtroOrgano !== 'todos') p.set('organo', filtroOrgano);
    if (filtroCriterio !== 'todos') p.set('criterio', filtroCriterio);
    if (filtroTipoCriterio !== 'todos') p.set('tipo', filtroTipoCriterio);
    const qs = p.toString();
    const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', next);
  }, [
    hydratedUrl,
    busqueda,
    filtroTema,
    filtroMateria,
    filtroEstado,
    filtroOrgano,
    filtroCriterio,
    filtroTipoCriterio,
  ]);

  useEffect(() => {
    async function fetchCasos() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/casos-ia'),
          fetchOverlayEn('casos'),
        ]);
        const data = await response.json();
        if (data.casos) {
          setCasos(aplicarOverlayCasoLista(data.casos, overlay));
        }
      } catch (error) {
        console.error('Error fetching casos:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCasos();
  }, []);

  const hayFiltrosActivos =
    Boolean(busqueda.trim()) ||
    filtroTema !== 'todos' ||
    filtroMateria !== 'todos' ||
    filtroEstado !== 'todos' ||
    filtroOrgano !== 'todos' ||
    filtroCriterio !== 'todos' ||
    filtroTipoCriterio !== 'todos';

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroTema('todos');
    setFiltroMateria('todos');
    setFiltroEstado('todos');
    setFiltroOrgano('todos');
    setFiltroCriterio('todos');
    setFiltroTipoCriterio('todos');
  };

  const casosOrdenados = useMemo(() => {
    const q = busqueda
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const filtrados = casos.filter((caso) => {
      if (filtroTema !== 'todos' && caso.temaIA !== filtroTema) return false;
      if (filtroMateria !== 'todos' && caso.materia !== filtroMateria) return false;
      if (filtroEstado !== 'todos' && caso.estado !== filtroEstado) return false;
      if (filtroOrgano !== 'todos' && organoDeCaso(caso) !== filtroOrgano) return false;

      const criterios = criteriosDelCaso(caso);
      if (filtroCriterio === 'con_criterio' && !criterios.length) return false;
      if (filtroCriterio === 'sin_criterio' && criterios.length) return false;
      if (filtroTipoCriterio !== 'todos' && !criterios.some((c) => c.tipo === filtroTipoCriterio)) {
        return false;
      }

      if (q) {
        const haystack = [
          caso.nombre,
          caso.expedienteActual,
          caso.tribunalActual,
          caso.folio,
          caso.resumen,
          caso.elementoIA,
          caso.partes?.actor,
          caso.partes?.demandado,
          ...criterios.flatMap((c) => [c.rubro, c.clave, c.registro, c.instanciaEmisora]),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const pesoCriterio = (c: CasoIA) => {
      const crits = criteriosDelCaso(c);
      if (crits.some((x) => getTipoCriterio(x.tipo).vinculante === 'obligatoria')) return 3;
      if (crits.length > 0) return 2;
      if (c.estado === 'resuelto') return 1;
      return 0;
    };

    return [...filtrados].sort((a, b) => pesoCriterio(b) - pesoCriterio(a));
  }, [
    casos,
    busqueda,
    filtroTema,
    filtroMateria,
    filtroEstado,
    filtroOrgano,
    filtroCriterio,
    filtroTipoCriterio,
  ]);

  const stats = useMemo(
    () => ({
      total: casos.length,
      conCriterio: casos.filter((c) => criteriosDelCaso(c).length > 0).length,
      jurisprudencias: casos.flatMap(criteriosDelCaso).filter((c) => c.tipo === 'jurisprudencia').length,
      tesisAisladas: casos.flatMap(criteriosDelCaso).filter((c) => c.tipo === 'tesis_aislada').length,
    }),
    [casos]
  );

  const formatFecha = (fecha: string) => {
    if (!fecha || !Number.isFinite(Date.parse(fecha))) return 'N/A';
    return new Date(fecha).toLocaleDateString('en-US', {
      timeZone: ZONA_FECHAS,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <JudicialCatalogueHero locale="en" counts={stats} loading={loading} />

      {/* Search, filters and binding-force guide */}
      <section
        id="judicial-catalogue"
        tabIndex={-1}
        className="scroll-mt-28 bg-gray-50 border-b border-gray-200/70 py-5 md:py-6"
      >
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Search by case, docket, SJF record (e.g. 2031640), court, or heading..."
                aria-label="Search AI judicial cases"
                className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-300/60 rounded-lg text-sm font-sans-tech text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/api/export?coleccion=casos"
                download
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-purple-300 hover:text-purple-700 transition-colors"
              >
                <Download size={13} />
                CSV
              </a>
              <a
                href="/api/export?coleccion=casos&formato=json"
                download
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-purple-300 hover:text-purple-700 transition-colors"
              >
                <Download size={13} />
                JSON
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                AI Topic
              </label>
              <select
                value={filtroTema}
                onChange={(e) => setFiltroTema(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                {Object.entries(TEMAS_IA_EN).map(([key, { label, emoji }]) => (
                  <option key={key} value={key}>
                    {emoji} {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Area of Law
              </label>
              <select
                value={filtroMateria}
                onChange={(e) => setFiltroMateria(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                {Object.entries(MATERIAS_EN).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Court
              </label>
              <select
                value={filtroOrgano}
                onChange={(e) => setFiltroOrgano(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                {Object.entries(ORGANOS_LABELS_EN).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Status
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                <option value="resuelto">Resolved</option>
                <option value="en_proceso">In progress</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Precedent
              </label>
              <select
                value={filtroCriterio}
                onChange={(e) => setFiltroCriterio(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                <option value="con_criterio">With legal standard</option>
                <option value="sin_criterio">No standard yet</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Type
              </label>
              <select
                value={filtroTipoCriterio}
                onChange={(e) => setFiltroTipoCriterio(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">All</option>
                {Object.entries(TIPOS_CRITERIO_EN).map(([key, { label, emoji }]) => (
                  <option key={key} value={key}>
                    {emoji} {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <details className="bg-white border border-purple-200/70 rounded-xl px-4 py-3 text-sm">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-sans-tech font-medium text-purple-900">
              <span className="inline-flex items-center gap-2">
                <BookOpen size={15} className="text-purple-600" />
                Quick guide: binding force of judicial standards in Mexico
              </span>
              <span className="text-xs font-mono text-purple-600">Expand</span>
            </summary>
            <div className="mt-3 pt-3 border-t border-purple-100 grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-gray-700 leading-relaxed">
              <div className="p-3 rounded-lg bg-purple-50/70 border border-purple-100">
                <p className="font-semibold text-purple-900 mb-1">⚖️ Jurisprudencia / SCJN Precedent</p>
                <p>
                  <strong>Binding</strong> on lower courts (Art. 217 Amparo Law). Established by an 8+ vote Supreme Court
                  Plenary ruling, reiteration, or resolution of circuit splits.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100">
                <p className="font-semibold text-amber-900 mb-1">📜 Tesis Aislada (Isolated thesis)</p>
                <p>
                  <strong>Persuasive (non-binding)</strong>. Documents a federal court&apos;s reasoning in a single case;
                  useful as authority, but does not bind other courts.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="font-semibold text-slate-900 mb-1">🏛️ Dismissed Plenary / 🗳️ TEPJF / Pending</p>
                <p>
                  A <strong>dismissed</strong> constitutional challenge leaves the statute in force without a binding
                  precedent. <strong>TEPJF</strong> rulings bind the parties and electoral authorities. Pending cases
                  have no final judgment yet.
                </p>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* Cases / Criteria List */}
      <section className="py-8 md:py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-serif-display text-2xl md:text-3xl font-light text-gray-900">
              Criteria and <span className="italic text-purple-500">precedents</span>
            </h2>
            <div className="flex items-center gap-3">
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="text-xs font-sans-tech text-purple-600 hover:text-purple-800 underline"
                >
                  Clear filters
                </button>
              )}
              <span className="text-xs font-mono text-gray-500">
                {casosOrdenados.length} of {casos.length}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-gray-100 rounded w-1/2 mb-2" />
                  <div className="h-4 bg-gray-100 rounded w-full" />
                </div>
              ))}
            </div>
          ) : casosOrdenados.length === 0 ? (
            <div className="text-center py-16">
              <Gavel className="w-16 h-16 text-purple-200 mx-auto mb-4" />
              <h3 className="font-serif-display text-xl text-gray-900 mb-2">
                {casos.length === 0 ? 'Coming soon' : 'No results'}
              </h3>
              <p className="text-gray-500 font-sans-tech max-w-md mx-auto">
                {casos.length === 0
                  ? "We're documenting the first AI-related judicial criteria in Mexico's court system."
                  : 'No cases match the selected search or filters.'}
              </p>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-sans-tech hover:bg-purple-700"
                >
                  Show all cases
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {casosOrdenados.map((caso) => {
                const isExpanded = expandedId === caso.id;
                const criterios = criteriosDelCaso(caso);
                const primerCriterio = criterios[0];
                const tienePartes = Boolean(caso.partes?.actor?.trim() || caso.partes?.demandado?.trim());

                return (
                  <article key={caso.id} className={precedentStyles.catalogueCard}>
                    <PrecedentCatalogueCard
                      record={caso}
                      locale="en"
                      expanded={isExpanded}
                      onToggle={() => setExpandedId(isExpanded ? null : caso.id)}
                      classification={primerCriterio?.tipo ? getTipoCriterioEn(primerCriterio.tipo).label : undefined}
                    />

                    {/* Expanded content */}
                    {isExpanded && (
                      <div className="border-t border-gray-100 bg-gray-50/50 p-5 md:p-6">
                        {criterios.length > 0 && (
                          <div className="space-y-5 mb-6 border-b border-gray-200 pb-6">
                            {criterios.map((crit, cIdx) => {
                              const tipoEn = getTipoCriterioEn(crit.tipo);
                              const tipoMeta = getTipoCriterio(crit.tipo);
                              const sjfUrl = urlSjfTesis(crit.registro);
                              return (
                                <div key={cIdx} className={cIdx > 0 ? 'pt-5 border-t border-purple-100' : ''}>
                                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-sans-tech bg-purple-100 text-purple-700 border border-purple-200">
                                      {tipoEn.emoji} {tipoEn.label}
                                    </span>
                                    <span className="text-[11px] font-sans-tech text-purple-800 bg-white px-2 py-0.5 rounded border border-purple-100">
                                      {tipoMeta.obligatoriedadEn}
                                    </span>
                                    {crit.clave && (
                                      <span className="text-xs font-mono px-2 py-0.5 bg-purple-200/70 text-purple-900 rounded">
                                        {crit.clave}
                                      </span>
                                    )}
                                    {crit.registro && crit.registro !== 'No aplica' && (
                                      sjfUrl ? (
                                        <a
                                          href={sjfUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 text-xs font-mono text-purple-700 hover:underline"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          SJF Record: {crit.registro}
                                          <ExternalLink size={11} />
                                        </a>
                                      ) : (
                                        <span className="text-xs font-mono text-purple-600">
                                          Record: {crit.registro}
                                        </span>
                                      )
                                    )}
                                    {crit.epoca && (
                                      <span className="text-xs text-purple-500">· {crit.epoca}</span>
                                    )}
                                  </div>

                                  {crit.sustituidaPor && (
                                    <div className="mb-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                                      <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-600" />
                                      <span>
                                        {crit.sustituidaPor.nota}{' '}
                                        {crit.sustituidaPor.id && (
                                          <Link
                                            href={`/en/casos-ia/${crit.sustituidaPor.id}`}
                                            className="underline font-semibold"
                                          >
                                            View current precedent →
                                          </Link>
                                        )}
                                      </span>
                                    </div>
                                  )}

                                  <h3 className="font-serif-display font-semibold text-gray-900 text-lg md:text-xl leading-snug mb-2">
                                    {crit.rubro}
                                  </h3>

                                  {crit.texto?.trim() && (
                                    <p className="text-gray-700 font-sans-tech text-sm leading-relaxed mb-3">
                                      &quot;{crit.texto}&quot;
                                    </p>
                                  )}

                                  {crit.reglasPrincipales && crit.reglasPrincipales.length > 0 && (
                                    <div className="bg-white/80 rounded-lg p-3.5 mb-2.5 border border-purple-100">
                                      <h4 className="text-xs font-sans-tech font-semibold text-purple-700 uppercase tracking-wider mb-1.5">
                                        What it establishes
                                      </h4>
                                      <ul className="space-y-1">
                                        {crit.reglasPrincipales.slice(0, 3).map((regla, idx) => (
                                          <li key={idx} className="text-sm text-purple-900 font-sans-tech flex items-start gap-2">
                                            <span className="text-purple-400 mt-1">•</span>
                                            {regla}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {crit.instanciaEmisora && (
                                    <div className="text-xs text-purple-600 font-sans-tech">
                                      <Building size={12} className="inline mr-1" />
                                      {crit.instanciaEmisora}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* AI element */}
                        {caso.elementoIA && (
                          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                            <h4 className="text-xs font-sans-tech font-semibold text-blue-700 uppercase tracking-wider mb-2">
                              Role of AI in this case
                            </h4>
                            <p className="text-blue-900 font-sans-tech text-sm leading-relaxed">
                              {caso.elementoIA}
                            </p>
                          </div>
                        )}

                        <div className={`grid ${tienePartes ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6 mb-6`}>
                          {tienePartes && (
                            <div>
                              <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                                Parties
                              </h4>
                              <div className="space-y-1 text-sm">
                                {caso.partes?.actor?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Plaintiff:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.actor}</span>
                                  </p>
                                )}
                                {caso.partes?.demandado?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Defendant:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.demandado}</span>
                                  </p>
                                )}
                                {caso.partes?.terceros?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Third parties:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.terceros}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          <div>
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Details
                            </h4>
                            <div className="space-y-1 text-sm">
                              <p>
                                <span className="text-gray-500">Case file:</span>{' '}
                                <span className="text-gray-900 font-mono">{caso.expedienteActual}</span>
                              </p>
                              <p>
                                <span className="text-gray-500">Current court:</span>{' '}
                                <span className="text-gray-900">{caso.tribunalActual}</span>
                              </p>
                              <p>
                                <span className="text-gray-500">Subject matter:</span>{' '}
                                <span className="text-gray-900">{MATERIAS_EN[caso.materia] || caso.materia}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Facts */}
                        {caso.hechos && (
                          <div className="mb-6">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Facts
                            </h4>
                            <p className="text-gray-600 font-sans-tech text-sm leading-relaxed">
                              {caso.hechos}
                            </p>
                          </div>
                        )}

                        {/* Procedural history */}
                        {caso.trayectoria && caso.trayectoria.length > 0 && (
                          <div className="mb-6">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-3">
                              Procedural history
                            </h4>
                            <div className="space-y-3">
                              {caso.trayectoria.map((inst, idx) => (
                                <div
                                  key={idx}
                                  className={`relative pl-6 pb-3 ${
                                    idx < caso.trayectoria.length - 1 ? 'border-l-2 border-gray-200' : ''
                                  }`}
                                >
                                  <div
                                    className={`absolute left-[-5px] top-1 w-3 h-3 rounded-full ${
                                      inst.estado === 'resuelto' ? 'bg-green-500' : 'bg-yellow-500'
                                    }`}
                                  ></div>
                                  <div className="bg-white border border-gray-200 rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-sans-tech font-medium text-gray-900 text-sm">
                                        {inst.tribunal}
                                      </span>
                                      <span
                                        className={`text-xs px-2 py-0.5 rounded-full ${
                                          inst.estado === 'resuelto'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                        }`}
                                      >
                                        {inst.estado === 'resuelto' ? inst.sentido : 'In progress'}
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-500 font-mono mb-1">
                                      {inst.tipo} · {inst.expediente}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                      {(() => {
                                        const esSjf = /semanario judicial/i.test(inst.tribunal || '');
                                        const fIng = inst.fechaIngreso && Number.isFinite(Date.parse(inst.fechaIngreso)) ? formatFecha(inst.fechaIngreso) : null;
                                        const fRes = inst.fechaResolucion && Number.isFinite(Date.parse(inst.fechaResolucion)) ? formatFecha(inst.fechaResolucion) : null;
                                        if (esSjf) {
                                          return [fIng ? `Published: ${fIng}` : null, fRes ? `Binding: ${fRes}` : null].filter(Boolean).join(' · ') || 'Date not recorded';
                                        }
                                        return [fIng ? `Filed: ${fIng}` : null, fRes ? `Ruled: ${fRes}` : null].filter(Boolean).join(' → ') || 'Date not recorded';
                                      })()}
                                    </div>
                                    {inst.resumen && (
                                      <p className="text-xs text-gray-600 mt-2">{inst.resumen}</p>
                                    )}
                                    {inst.generoCriterio && (
                                      <div className="mt-2 text-xs text-purple-600 font-medium">
                                        📜 This instance generated a precedent
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Documents */}
                        {caso.documentos && caso.documentos.length > 0 && (
                          <div className="mb-5">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Documents
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {caso.documentos.map((doc, idx) => {
                                const urlValida = typeof doc.url === 'string' && /^https?:\/\//i.test(doc.url);
                                return urlValida ? (
                                  <a
                                    key={idx}
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:border-purple-300 hover:text-purple-600 transition-colors"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <FileText size={14} />
                                    {doc.titulo}
                                    <ExternalLink size={12} />
                                  </a>
                                ) : (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-2 px-3 py-2 bg-gray-50 border border-dashed border-gray-200 rounded-lg text-sm text-gray-400"
                                  >
                                    <FileText size={14} />
                                    {doc.titulo} · unavailable
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="pt-3 border-t border-gray-200/70 flex justify-end">
                          <Link
                            href={`/en/casos-ia/${caso.id}`}
                            className="inline-flex items-center gap-1.5 text-sm font-sans-tech font-medium text-purple-700 hover:text-purple-900"
                          >
                            Open full case file & legal citation
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Footer info */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-8 pt-6 border-t border-gray-200/50 text-xs font-sans-tech text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Precedents documented with direct SJF links and verifiable official sources</span>
            </div>
            <Link href="/en/metodologia" className="font-mono text-purple-600 hover:underline">
              Methodology & sources →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
