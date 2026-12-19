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
import {
  criteriosDelCaso,
  CasoIA,
  TEMAS_IA,
  MATERIAS,
  TIPOS_CRITERIO,
  getTipoCriterio,
  urlSjfTesis,
} from '@/types/casos-ia';
import JudicialCatalogueHero from '@/components/JudicialCatalogueHero';
import { PrecedentCatalogueCard } from '@/components/PrecedentCards';
import precedentStyles from '@/components/precedent-cards.module.css';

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

const ORGANOS_LABELS: Record<string, string> = {
  scjn: 'SCJN (Suprema Corte)',
  pjf: 'Tribunales Colegiados / Juzgados PJF',
  tepjf: 'TEPJF (Electoral)',
  administrativo: 'TFJA / Órganos administrativos',
  otro: 'Otros tribunales / locales',
};

export default function CasosIAPage() {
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

  // Hidratar filtros desde query params (?q=, ?tema=, ?materia=, ?estado=, ?organo=, ?criterio=, ?tipo=)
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

  // Sincronizar filtros a la URL para compartir vistas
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
        const response = await fetch('/api/casos-ia');
        const data = await response.json();
        if (data.casos) {
          setCasos(data.casos);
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
    return new Date(fecha).toLocaleDateString('es-MX', {
      timeZone: ZONA_FECHAS,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <JudicialCatalogueHero locale="es" counts={stats} loading={loading} />

      {/* Buscador, filtros y guía de fuerza vinculante */}
      <section
        id="judicial-catalogue"
        tabIndex={-1}
        className="scroll-mt-28 bg-gray-50 border-b border-gray-200/70 py-5 md:py-6"
      >
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24 space-y-4">
          {/* Barra de búsqueda + descargas */}
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por caso, expediente, registro SJF (ej. 2031640), clave, tribunal o rubro..."
                aria-label="Buscar casos judiciales de IA"
                className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-300/60 rounded-lg text-sm font-sans-tech text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  aria-label="Limpiar búsqueda"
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

          {/* Selectores de filtro */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Tema IA
              </label>
              <select
                value={filtroTema}
                onChange={(e) => setFiltroTema(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {Object.entries(TEMAS_IA).map(([key, { label, emoji }]) => (
                  <option key={key} value={key}>
                    {emoji} {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Materia
              </label>
              <select
                value={filtroMateria}
                onChange={(e) => setFiltroMateria(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todas</option>
                {Object.entries(MATERIAS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Órgano
              </label>
              <select
                value={filtroOrgano}
                onChange={(e) => setFiltroOrgano(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {Object.entries(ORGANOS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Estado
              </label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                <option value="resuelto">Resueltos</option>
                <option value="en_proceso">En proceso</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Criterio
              </label>
              <select
                value={filtroCriterio}
                onChange={(e) => setFiltroCriterio(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                <option value="con_criterio">Con criterio</option>
                <option value="sin_criterio">Sin criterio aún</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                Tipo de criterio
              </label>
              <select
                value={filtroTipoCriterio}
                onChange={(e) => setFiltroTipoCriterio(e.target.value)}
                className="w-full px-2.5 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {Object.entries(TIPOS_CRITERIO).map(([key, { label, emoji }]) => (
                  <option key={key} value={key}>
                    {emoji} {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guía de fuerza vinculante en México */}
          <details className="bg-white border border-purple-200/70 rounded-xl px-4 py-3 text-sm">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-sans-tech font-medium text-purple-900">
              <span className="inline-flex items-center gap-2">
                <BookOpen size={15} className="text-purple-600" />
                Guía rápida: ¿qué fuerza vinculante tiene cada criterio en México?
              </span>
              <span className="text-xs font-mono text-purple-600">Desplegar</span>
            </summary>
            <div className="mt-3 pt-3 border-t border-purple-100 grid md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-gray-700 leading-relaxed">
              <div className="p-3 rounded-lg bg-purple-50/70 border border-purple-100">
                <p className="font-semibold text-purple-900 mb-1">⚖️ Jurisprudencia / Precedente SCJN</p>
                <p>
                  <strong>Obligatoria</strong> para tribunales inferiores (art. 217 Ley de Amparo). Un precedente del
                  Pleno SCJN aprobado por 8+ votos (o Salas por 4+ antes de 2025) o reiteración/contradicción de
                  criterios fija regla vinculante.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100">
                <p className="font-semibold text-amber-900 mb-1">📜 Tesis aislada</p>
                <p>
                  <strong>Orientadora (no obligatoria)</strong>. Documenta el razonamiento de un Tribunal Colegiado o
                  Sala en un caso concreto; sirve como argumento persuasivo, pero no vincula a otros órganos.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <p className="font-semibold text-slate-900 mb-1">🏛️ Pleno desestimada / 🗳️ TEPJF / En trámite</p>
                <p>
                  Una acción de inconstitucionalidad <strong>desestimada</strong> deja vigente la norma sin fijar
                  precedente. Las resoluciones del <strong>TEPJF</strong> vinculan a las partes y autoridades
                  electorales. Los casos <strong>en proceso</strong> aún no tienen sentencia firme.
                </p>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* Lista de Casos/Criterios */}
      <section className="py-8 md:py-12 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-serif-display text-2xl md:text-3xl font-light text-gray-900">
              Criterios y <span className="italic text-purple-500">precedentes</span>
            </h2>
            <div className="flex items-center gap-3">
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="text-xs font-sans-tech text-purple-600 hover:text-purple-800 underline"
                >
                  Limpiar filtros
                </button>
              )}
              <span className="text-xs font-mono text-gray-500">
                {casosOrdenados.length} de {casos.length}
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
                {casos.length === 0 ? 'Próximamente' : 'Sin resultados'}
              </h3>
              <p className="text-gray-500 font-sans-tech max-w-md mx-auto">
                {casos.length === 0
                  ? 'Estamos documentando los primeros criterios de IA en el sistema judicial mexicano.'
                  : 'No hay casos que coincidan con la búsqueda o filtros seleccionados.'}
              </p>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-sans-tech hover:bg-purple-700"
                >
                  Ver todos los casos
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
                      locale="es"
                      expanded={isExpanded}
                      onToggle={() => setExpandedId(isExpanded ? null : caso.id)}
                      classification={primerCriterio?.tipo ? getTipoCriterio(primerCriterio.tipo).label : undefined}
                    />

                    {/* Contenido expandido */}
                    {isExpanded && (
                      <div className="border-t border-gray-100 bg-gray-50/50 p-5 md:p-6">
                        {criterios.length > 0 && (
                          <div className="space-y-5 mb-6 border-b border-gray-200 pb-6">
                            {criterios.map((crit, cIdx) => {
                              const tipoMeta = getTipoCriterio(crit.tipo);
                              const sjfUrl = urlSjfTesis(crit.registro);
                              return (
                                <div
                                  key={cIdx}
                                  className={cIdx > 0 ? 'pt-5 border-t border-purple-100' : ''}
                                >
                                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold font-sans-tech bg-purple-100 text-purple-700 border border-purple-200">
                                      {tipoMeta.emoji} {tipoMeta.label}
                                    </span>
                                    <span className="text-[11px] font-sans-tech text-purple-800 bg-white px-2 py-0.5 rounded border border-purple-100">
                                      {tipoMeta.obligatoriedadEs}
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
                                          Registro SJF: {crit.registro}
                                          <ExternalLink size={11} />
                                        </a>
                                      ) : (
                                        <span className="text-xs font-mono text-purple-600">
                                          Registro: {crit.registro}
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
                                            href={`/casos-ia/${crit.sustituidaPor.id}`}
                                            className="underline font-semibold"
                                          >
                                            Ver criterio vigente →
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
                                        Qué establece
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

                        {/* Elemento IA */}
                        {caso.elementoIA && (
                          <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                            <h4 className="text-xs font-sans-tech font-semibold text-blue-700 uppercase tracking-wider mb-2">
                              Elemento de IA en el caso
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
                                Partes
                              </h4>
                              <div className="space-y-1 text-sm">
                                {caso.partes?.actor?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Actor:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.actor}</span>
                                  </p>
                                )}
                                {caso.partes?.demandado?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Demandado:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.demandado}</span>
                                  </p>
                                )}
                                {caso.partes?.terceros?.trim() && (
                                  <p>
                                    <span className="text-gray-500">Terceros:</span>{' '}
                                    <span className="text-gray-900">{caso.partes.terceros}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          <div>
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Información
                            </h4>
                            <div className="space-y-1 text-sm">
                              <p>
                                <span className="text-gray-500">Expediente:</span>{' '}
                                <span className="text-gray-900 font-mono">{caso.expedienteActual}</span>
                              </p>
                              <p>
                                <span className="text-gray-500">Tribunal actual:</span>{' '}
                                <span className="text-gray-900">{caso.tribunalActual}</span>
                              </p>
                              <p>
                                <span className="text-gray-500">Materia:</span>{' '}
                                <span className="text-gray-900">{MATERIAS[caso.materia] || caso.materia}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Hechos */}
                        {caso.hechos && (
                          <div className="mb-6">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Hechos
                            </h4>
                            <p className="text-gray-600 font-sans-tech text-sm leading-relaxed">
                              {caso.hechos}
                            </p>
                          </div>
                        )}

                        {/* Trayectoria procesal */}
                        {caso.trayectoria && caso.trayectoria.length > 0 && (
                          <div className="mb-6">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-3">
                              Trayectoria procesal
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
                                        {inst.estado === 'resuelto' ? inst.sentido : 'En proceso'}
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
                                          return [fIng ? `Publicación: ${fIng}` : null, fRes ? `Obligatoria: ${fRes}` : null].filter(Boolean).join(' · ') || 'Sin fecha registrada';
                                        }
                                        return [fIng ? `Ingreso: ${fIng}` : null, fRes ? `Resolución: ${fRes}` : null].filter(Boolean).join(' → ') || 'Sin fecha registrada';
                                      })()}
                                    </div>
                                    {inst.resumen && (
                                      <p className="text-xs text-gray-600 mt-2">{inst.resumen}</p>
                                    )}
                                    {inst.generoCriterio && (
                                      <div className="mt-2 text-xs text-purple-600 font-medium">
                                        📜 Esta instancia generó criterio
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Documentos con URL válida */}
                        {caso.documentos && caso.documentos.length > 0 && (
                          <div className="mb-5">
                            <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-2">
                              Documentos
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
                                    {doc.titulo} · no disponible
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="pt-3 border-t border-gray-200/70 flex justify-end">
                          <Link
                            href={`/casos-ia/${caso.id}`}
                            className="inline-flex items-center gap-1.5 text-sm font-sans-tech font-medium text-purple-700 hover:text-purple-900"
                          >
                            Abrir expediente completo y cita jurídica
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
              <span>Criterios documentados con enlace directo al SJF y fuentes oficiales verificables</span>
            </div>
            <Link href="/metodologia" className="font-mono text-purple-600 hover:underline">
              Metodología y fuentes →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
