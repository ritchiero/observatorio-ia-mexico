'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import { normalizarCamara, entidadDe, etiquetaCamara, ENTIDADES_MEXICO } from '@/lib/camaras';
import { ZONA_FECHAS } from '@/lib/utils';
import { IniciativaLegislativa, IniciativaStatus, CategoriaImpacto } from '@/types';
import {
  conteoLegislativo,
  ordenamientoAfectado,
  ORDENAMIENTOS_CATALOGO,
  comisionDe,
  diasSinMovimiento,
  TEMAS_CANONICOS,
  temasUnificados,
  esLegislaturaVigente,
} from '@/lib/legislacion-meta';
import {
  Scale,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Download,
  ExternalLink,
  BookOpen,
  Clock,
  GitCompare,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import FolioBadge from '@/components/FolioBadge';
import LegislativeCatalogueHero from '@/components/LegislativeCatalogueHero';
import ComparadorIniciativas from '@/components/ComparadorIniciativas';

interface Props {
  iniciativas: IniciativaLegislativa[];
}

const PRESETS_COMPARADOR = [
  {
    id: 'lgia',
    label: 'Ley General de IA / Art. 73',
    match: (i: IniciativaLegislativa) => {
      const ord = ordenamientoAfectado(i).clave;
      return ord === 'ley_ia' || ord === 'cpeum';
    },
  },
  {
    id: 'deepfakes',
    label: 'Deepfakes y Código Penal',
    match: (i: IniciativaLegislativa) =>
      temasUnificados(i).includes('deepfakes_violencia') || ordenamientoAfectado(i).clave === 'codigo_penal',
  },
  {
    id: 'pi',
    label: 'Propiedad intelectual / LFDA',
    match: (i: IniciativaLegislativa) =>
      temasUnificados(i).includes('propiedad_intelectual') || ordenamientoAfectado(i).clave === 'lfda_pi',
  },
  {
    id: 'judicial',
    label: 'IA en el Poder Judicial',
    match: (i: IniciativaLegislativa) =>
      temasUnificados(i).includes('justicia_proceso') || ordenamientoAfectado(i).clave === 'justicia_amparo',
  },
];

function fechaMs(fecha: unknown): number {
  if (!fecha) return 0;
  const obj = fecha as { toDate?: () => Date };
  const d = typeof obj?.toDate === 'function' ? obj.toDate() : new Date(String(fecha));
  return Number.isFinite(d.getTime()) ? d.getTime() : 0;
}

export default function LegislacionClient({ iniciativas }: Props) {
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');
  const [filtroLegislatura, setFiltroLegislatura] = useState<string>('todos');
  const [soloVigentes, setSoloVigentes] = useState<boolean>(false);
  const [filtroCamara, setFiltroCamara] = useState<string>('todos');
  const [filtroTema, setFiltroTema] = useState<string>('todos');
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroOrdenamiento, setFiltroOrdenamiento] = useState<string>('todos');
  const [filtroPartido, setFiltroPartido] = useState<string>('todos');
  const [orden, setOrden] = useState<'recientes' | 'antiguas' | 'rezago' | 'az'>('recientes');
  const [busqueda, setBusqueda] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [compararIds, setCompararIds] = useState<string[]>([]);
  const [comparadorAbierto, setComparadorAbierto] = useState<boolean>(false);
  const [hydratedUrl, setHydratedUrl] = useState(false);

  // Hidratar desde query params (?q=, ?camara=, ?status=, ?leg=, ?vigentes=1, ?tema=, ?entidad=, ?ordenamiento=, ?partido=, ?orden=)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    if (p.get('q')) setBusqueda(p.get('q') || '');
    if (p.get('camara')) setFiltroCamara(p.get('camara') || 'todos');
    if (p.get('status')) setFiltroStatus(p.get('status') || 'todos');
    if (p.get('leg')) setFiltroLegislatura(p.get('leg') || 'todos');
    if (p.get('vigentes') === '1') setSoloVigentes(true);
    if (p.get('tema')) setFiltroTema(p.get('tema') || 'todos');
    if (p.get('entidad')) setFiltroEstado(p.get('entidad') || 'todos');
    if (p.get('ordenamiento')) setFiltroOrdenamiento(p.get('ordenamiento') || 'todos');
    if (p.get('partido')) setFiltroPartido(p.get('partido') || 'todos');
    const ord = p.get('orden');
    if (ord === 'recientes' || ord === 'antiguas' || ord === 'rezago' || ord === 'az') setOrden(ord);
    setHydratedUrl(true);
  }, []);

  useEffect(() => {
    if (!hydratedUrl || typeof window === 'undefined') return;
    const p = new URLSearchParams();
    if (busqueda.trim()) p.set('q', busqueda.trim());
    if (filtroCamara !== 'todos') p.set('camara', filtroCamara);
    if (filtroStatus !== 'todos') p.set('status', filtroStatus);
    if (filtroLegislatura !== 'todos') p.set('leg', filtroLegislatura);
    if (soloVigentes) p.set('vigentes', '1');
    if (filtroTema !== 'todos') p.set('tema', filtroTema);
    if (filtroEstado !== 'todos') p.set('entidad', filtroEstado);
    if (filtroOrdenamiento !== 'todos') p.set('ordenamiento', filtroOrdenamiento);
    if (filtroPartido !== 'todos') p.set('partido', filtroPartido);
    if (orden !== 'recientes') p.set('orden', orden);
    const qs = p.toString();
    const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', next);
  }, [
    hydratedUrl,
    busqueda,
    filtroCamara,
    filtroStatus,
    filtroLegislatura,
    soloVigentes,
    filtroTema,
    filtroEstado,
    filtroOrdenamiento,
    filtroPartido,
    orden,
  ]);

  const partidosDisponibles = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of iniciativas) {
      const p = (i.partido || '').trim();
      if (p) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([nombre]) => nombre);
  }, [iniciativas]);

  const stats = useMemo(() => conteoLegislativo(iniciativas), [iniciativas]);

  const iniciativasFiltradas = useMemo(() => {
    const qNorm = busqueda
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const filtered = iniciativas.filter((i) => {
      const st = (i.status || i.estatus || '').toLowerCase().trim();
      if (filtroStatus !== 'todos') {
        if (filtroStatus === 'publicada') {
          if (!/publicad|vigente/.test(st)) return false;
        } else if (filtroStatus === 'aprobada') {
          if (!/aprobad|publicad|vigente/.test(st)) return false;
        } else if (filtroStatus === 'desechada_termino') {
          if (!/desechad/.test(st)) return false;
        } else if (st !== filtroStatus) {
          return false;
        }
      }
      if (soloVigentes && !esLegislaturaVigente(i.legislatura)) return false;
      if (filtroLegislatura !== 'todos' && i.legislatura !== filtroLegislatura) return false;
      if (filtroCamara !== 'todos' && normalizarCamara(i.camara) !== filtroCamara) return false;
      if (filtroTema !== 'todos' && !temasUnificados(i).includes(filtroTema)) return false;
      if (filtroEstado !== 'todos' && entidadDe(i) !== filtroEstado) return false;
      if (filtroOrdenamiento !== 'todos' && ordenamientoAfectado(i).clave !== filtroOrdenamiento) return false;
      if (filtroPartido !== 'todos' && (i.partido || '').trim() !== filtroPartido) return false;

      if (qNorm) {
        const hay = [
          i.titulo,
          i.proponente,
          i.partido,
          i.descripcion,
          i.resumen,
          i.folio,
          i.numero != null ? String(i.numero) : '',
          comisionDe(i),
          ordenamientoAfectado(i).labelEs,
          entidadDe(i),
          ...(i.tematicas || []),
          ...(i.temas || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (orden === 'az') return (a.titulo || '').localeCompare(b.titulo || '', 'es');
      if (orden === 'antiguas') return fechaMs(a.fecha) - fechaMs(b.fecha);
      if (orden === 'rezago') {
        const ra = diasSinMovimiento(a);
        const rb = diasSinMovimiento(b);
        const da = ra.cerrada ? -1 : ra.dias ?? -1;
        const db = rb.cerrada ? -1 : rb.dias ?? -1;
        return db - da;
      }
      return fechaMs(b.fecha) - fechaMs(a.fecha);
    });
  }, [
    iniciativas,
    filtroStatus,
    soloVigentes,
    filtroLegislatura,
    filtroCamara,
    filtroTema,
    filtroEstado,
    filtroOrdenamiento,
    filtroPartido,
    busqueda,
    orden,
  ]);

  const iniciativasComparadas = useMemo(
    () => compararIds.map((id) => iniciativas.find((i) => i.id === id)).filter(Boolean) as IniciativaLegislativa[],
    [compararIds, iniciativas]
  );

  const toggleComparar = (id: string) => {
    setCompararIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const abrirPreset = (match: (i: IniciativaLegislativa) => boolean) => {
    const picks = [...iniciativas]
      .filter(match)
      .sort((a, b) => fechaMs(b.fecha) - fechaMs(a.fecha))
      .slice(0, 3)
      .map((i) => i.id);
    if (picks.length >= 2) {
      setCompararIds(picks);
      setComparadorAbierto(true);
    }
  };

  const hayFiltros =
    filtroStatus !== 'todos' ||
    filtroLegislatura !== 'todos' ||
    soloVigentes ||
    filtroCamara !== 'todos' ||
    filtroTema !== 'todos' ||
    filtroEstado !== 'todos' ||
    filtroOrdenamiento !== 'todos' ||
    filtroPartido !== 'todos' ||
    Boolean(busqueda);

  const limpiarFiltros = () => {
    setFiltroStatus('todos');
    setFiltroLegislatura('todos');
    setSoloVigentes(false);
    setFiltroCamara('todos');
    setFiltroTema('todos');
    setFiltroEstado('todos');
    setFiltroOrdenamiento('todos');
    setFiltroPartido('todos');
    setBusqueda('');
  };

  const getStatusBadge = (status: IniciativaStatus | string) => {
    const badges: Record<string, { text: string; color: string }> = {
      sin_turno_confirmado: { text: 'Sin turno confirmado', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      en_comisiones: { text: 'En comisiones', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'en comisiones': { text: 'En comisiones', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      presentada: { text: 'Presentada', color: 'bg-sky-100 text-sky-700 border-sky-200' },
      desechada_termino: { text: 'Desechada', color: 'bg-gray-100 text-gray-700 border-gray-200' },
      desechada: { text: 'Desechada', color: 'bg-gray-100 text-gray-700 border-gray-200' },
      archivada: { text: 'Archivada', color: 'bg-gray-100 text-gray-600 border-gray-200' },
      aprobada: { text: 'Aprobada', color: 'bg-green-100 text-green-700 border-green-200' },
      publicada: { text: 'Publicada', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      vigente: { text: 'Vigente', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      rechazada: { text: 'Rechazada', color: 'bg-red-100 text-red-700 border-red-200' },
      turnada: { text: 'Turnada', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      pendiente: { text: 'Pendiente', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      dictaminada: { text: 'Dictaminada', color: 'bg-orange-100 text-orange-700 border-orange-200' },
    };
    const normalizedStatus = (status || '').toString().toLowerCase().trim();
    if (badges[normalizedStatus]) return badges[normalizedStatus];
    if (normalizedStatus.includes('aprobad') || normalizedStatus.includes('publicad') || normalizedStatus.includes('vigente')) {
      return { text: status?.toString() || 'Aprobada', color: 'bg-green-100 text-green-700 border-green-200' };
    }
    if (normalizedStatus.includes('rechazad')) {
      return { text: status?.toString() || 'Rechazada', color: 'bg-red-100 text-red-700 border-red-200' };
    }
    if (normalizedStatus.includes('archivad') || normalizedStatus.includes('desechad')) {
      return { text: status?.toString() || 'Archivada', color: 'bg-gray-100 text-gray-700 border-gray-200' };
    }
    if (normalizedStatus.includes('dictam')) {
      return { text: status?.toString() || 'Dictaminada', color: 'bg-orange-100 text-orange-700 border-orange-200' };
    }
    if (normalizedStatus.includes('turnad') || normalizedStatus.includes('pendiente')) {
      return { text: status?.toString() || 'Turnada', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' };
    }
    return { text: status ? status.toString().replace(/_/g, ' ') : 'En proceso', color: 'bg-blue-100 text-blue-700 border-blue-200' };
  };

  const getCategoriaLabel = (categoria: CategoriaImpacto | string): string => {
    const labels: Record<CategoriaImpacto, string> = {
      propiedad_intelectual: 'Propiedad Intelectual',
      responsabilidad: 'Responsabilidad',
      etica: 'Ética',
      ciberseguridad: 'Ciberseguridad',
      seguridad_nacional: 'Seguridad Nacional',
      justicia: 'Justicia',
      educacion: 'Educación',
      salud: 'Salud',
      privacidad: 'Privacidad',
      derechos_autor: 'Derechos de Autor',
      violencia_genero: 'Violencia de Género',
      transparencia: 'Transparencia',
      trabajo: 'Trabajo',
      economia: 'Economía',
    };
    return labels[categoria as CategoriaImpacto] || categoria.replace(/_/g, ' ');
  };

  const formatFecha = (fecha: unknown) => {
    if (!fecha) return 'N/A';
    const obj = fecha as { toDate?: () => Date };
    const date = typeof obj?.toDate === 'function' ? obj.toDate() : new Date(String(fecha));
    if (!Number.isFinite(date.getTime())) return 'N/A';
    return date.toLocaleDateString('es-MX', {
      timeZone: ZONA_FECHAS,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getTipoLabel = (tipo: string): string => {
    const labels: Record<string, string> = {
      ley_federal: 'Ley Federal',
      reforma_codigo_penal: 'Reforma Código Penal',
      reforma_constitucional: 'Reforma Constitucional',
      reforma_educacion: 'Reforma Educación',
      reforma_salud: 'Reforma Salud',
      reforma_violencia_mujer: 'Reforma Violencia contra la Mujer',
      reforma_telecomunicaciones: 'Reforma Telecomunicaciones',
      reforma_derechos_autor: 'Reforma Derechos de Autor',
      reforma_trabajo: 'Reforma Laboral',
      reforma_otra: 'Reforma legal',
    };
    return labels[tipo] || (tipo || 'Iniciativa').replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (iniciativas.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <AlertCircle className="w-16 h-16 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-serif-display font-light text-gray-900 mb-2">
            Base de datos en preparación
          </h2>
          <p className="text-gray-600 font-sans-tech">
            Estamos importando las iniciativas legislativas documentadas.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <LegislativeCatalogueHero locale="es" counts={stats} />

      {/* Banner destacado al seguimiento de la Ley General de IA */}
      <div className="bg-emerald-50/80 border-b border-emerald-200/80">
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-sans-tech">
          <p className="text-emerald-950">
            <strong className="font-semibold">Seguimiento especial · Ley General de IA:</strong> compara la reforma al
            Art. 73 (feb. 2026), el borrador LGIA v1 (abr. 2026) y la iniciativa de Gaceta del Senado 165643 (10 dic. 2026).
          </p>
          <Link
            href="/proceso-legislativo"
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 whitespace-nowrap"
          >
            Abrir dossier LGIA
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Filters */}
      <section id="legislative-catalogue" tabIndex={-1} className="scroll-mt-28 bg-gray-50 border-b border-gray-200/70 py-5 md:py-6">
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24 space-y-4">
          {/* Búsqueda + vigencia + descargas */}
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="flex gap-2 flex-1 max-w-2xl">
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título, folio, proponente, partido, comisión, ordenamiento o tema..."
                aria-label="Buscar iniciativas legislativas"
                className="w-full px-4 py-2.5 border border-gray-300/60 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-sans-tech placeholder:text-gray-400"
              />
              {hayFiltros && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="px-3 py-2 text-xs text-gray-600 hover:text-gray-900 border border-gray-300/60 rounded-lg bg-white font-sans-tech whitespace-nowrap"
                >
                  Limpiar
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs font-sans-tech">
                <button
                  type="button"
                  onClick={() => setSoloVigentes(false)}
                  className={`px-2.5 py-1.5 rounded-md transition-colors ${!soloVigentes ? 'bg-blue-600 text-white font-medium' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  Todas ({iniciativas.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSoloVigentes(true)}
                  className={`px-2.5 py-1.5 rounded-md transition-colors ${soloVigentes ? 'bg-blue-600 text-white font-medium' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  Legislatura vigente (LXVI)
                </button>
              </div>
              <a
                href="/api/export?coleccion=iniciativas"
                download
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-300 hover:text-blue-700"
              >
                <Download size={13} />
                CSV
              </a>
              <a
                href="/api/export?coleccion=iniciativas&formato=json"
                download
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-300 hover:text-blue-700"
              >
                <Download size={13} />
                JSON
              </a>
            </div>
          </div>

          {/* Filtros en grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Cámara</label>
              <select
                value={filtroCamara}
                onChange={(e) => setFiltroCamara(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todas</option>
                <option value="Diputados">Diputados</option>
                <option value="Senado">Senado</option>
                <option value="Local">Congresos locales</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Estado</label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                <option value="en_comisiones">En comisiones</option>
                <option value="turnada">Turnadas</option>
                <option value="presentada">Presentadas</option>
                <option value="sin_turno_confirmado">Sin turno confirmado</option>
                <option value="dictaminada">Dictaminadas</option>
                <option value="publicada">Publicadas / ley vigente</option>
                <option value="aprobada">Aprobadas y publicadas</option>
                <option value="desechada_termino">Desechadas</option>
                <option value="archivada">Archivadas</option>
                <option value="rechazada">Rechazadas</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Legislatura</label>
              <select
                value={filtroLegislatura}
                onChange={(e) => setFiltroLegislatura(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todas</option>
                <option value="LXVI">LXVI (actual)</option>
                <option value="LXV">LXV</option>
                <option value="LXIV">LXIV</option>
                <option value="III_CDMX">CDMX III</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Tema</label>
              <select
                value={filtroTema}
                onChange={(e) => setFiltroTema(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {TEMAS_CANONICOS.map((t) => (
                  <option key={t.clave} value={t.clave}>{t.labelEs}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Ordenamiento</label>
              <select
                value={filtroOrdenamiento}
                onChange={(e) => setFiltroOrdenamiento(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {ORDENAMIENTOS_CATALOGO.map((o) => (
                  <option key={o.clave} value={o.clave}>{o.labelEs}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Entidad</label>
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todas</option>
                <option value="Federal">Federal</option>
                {ENTIDADES_MEXICO.map((ent) => (
                  <option key={ent} value={ent}>{ent}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-sans-tech font-semibold text-gray-500 mb-1 uppercase tracking-wider">Partido</label>
              <select
                value={filtroPartido}
                onChange={(e) => setFiltroPartido(e.target.value)}
                className="w-full px-2 py-2 border border-gray-300/50 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 font-sans-tech"
              >
                <option value="todos">Todos</option>
                {partidosDisponibles.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Atajos del comparador de iniciativas */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/70">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans-tech">
              <span className="inline-flex items-center gap-1 font-semibold text-gray-600 mr-1">
                <GitCompare size={13} className="text-blue-600" />
                Comparar rápido:
              </span>
              {PRESETS_COMPARADOR.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => abrirPreset(preset.match)}
                  className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-700 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {compararIds.length > 0 && (
              <button
                type="button"
                onClick={() => setComparadorAbierto(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-sans-tech font-medium hover:bg-blue-700 transition-colors"
              >
                <GitCompare size={13} />
                Comparar seleccionadas ({compararIds.length}/4)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Lista de iniciativas */}
      <section className="py-6 md:py-10 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-12 lg:px-24">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="font-serif-display text-xl md:text-3xl font-light text-gray-900">
              Iniciativas <span className="italic text-blue-500">documentadas</span>
            </h2>
            <div className="flex items-center gap-3">
              <label className="text-xs font-sans-tech text-gray-500 flex items-center gap-1.5">
                Ordenar:
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value as typeof orden)}
                  className="px-2 py-1 border border-gray-200 rounded-md text-xs text-gray-800 bg-white"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="antiguas">Más antiguas</option>
                  <option value="rezago">Mayor rezago (activas)</option>
                  <option value="az">A–Z</option>
                </select>
              </label>
              <span className="text-xs font-mono text-gray-500">
                {iniciativasFiltradas.length} de {iniciativas.length}
              </span>
            </div>
          </div>

          {iniciativasFiltradas.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-gray-200 rounded-xl">
              <Scale className="w-12 h-12 text-blue-200 mx-auto mb-3" />
              <p className="font-serif-display text-lg text-gray-900">Sin iniciativas con esos filtros</p>
              <p className="text-xs text-gray-500 mt-1">Prueba ajustando el tema, entidad o legislatura.</p>
              {hayFiltros && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-sans-tech"
                >
                  Ver todas las iniciativas
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Vista móvil: Cards */}
              <div className="md:hidden space-y-3">
                {iniciativasFiltradas.map((iniciativa) => {
                  const badge = getStatusBadge(iniciativa.status || iniciativa.estatus || '');
                  const isExpanded = expandedId === iniciativa.id;
                  const ord = ordenamientoAfectado(iniciativa);
                  const comision = comisionDe(iniciativa);
                  const rez = diasSinMovimiento(iniciativa);
                  const seleccionada = compararIds.includes(iniciativa.id);

                  return (
                    <div key={iniciativa.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                      <div className="p-4 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : iniciativa.id)}>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <FolioBadge folio={iniciativa.folio} size="sm" />
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium font-sans-tech border ${badge.color}`}>
                              {badge.text}
                            </span>
                            {rez.estancada && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                                <Clock size={10} /> {rez.etiquetaEs}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={seleccionada}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => toggleComparar(iniciativa.id)}
                              aria-label={`Comparar ${iniciativa.titulo}`}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                          </div>
                        </div>

                        <h3 className="text-sm font-sans-tech font-medium text-gray-900 leading-snug mb-1.5">
                          {iniciativa.titulo}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                          <span className="font-mono">{formatFecha(iniciativa.fecha)}</span>
                          <span>·</span>
                          <span>{etiquetaCamara(iniciativa.camara)}</span>
                          <span>·</span>
                          <span className="text-blue-700 font-medium">{ord.labelEs}</span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-gray-100 bg-gray-50/60 p-4 space-y-3">
                          <div className="text-xs space-y-1">
                            <p><span className="text-gray-400 uppercase">Proponente:</span> <span className="text-gray-900">{iniciativa.proponente}</span> {iniciativa.partido && <span className="text-gray-500">({iniciativa.partido})</span>}</p>
                            {comision && <p><span className="text-gray-400 uppercase">Comisión:</span> <span className="text-gray-800">{comision}</span></p>}
                            <p><span className="text-gray-400 uppercase">Entidad / Leg.:</span> <span className="text-gray-800">{entidadDe(iniciativa)} · {iniciativa.legislatura}</span></p>
                          </div>

                          {(iniciativa.resumen || iniciativa.descripcion) && (
                            <p className="text-xs text-gray-600 leading-relaxed">{iniciativa.resumen || iniciativa.descripcion}</p>
                          )}

                          <div className="flex flex-wrap gap-2 pt-1">
                            <Link
                              href={`/legislacion/${iniciativa.id}`}
                              className="px-3 py-2 bg-blue-600 text-white font-sans-tech text-xs font-medium rounded-lg"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Ver expediente
                            </Link>
                            {iniciativa.articuloSlug && (
                              <Link
                                href={`/hemeroteca/${iniciativa.articuloSlug}`}
                                className="px-3 py-2 bg-cyan-50 border border-cyan-200 text-cyan-800 font-sans-tech text-xs font-medium rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                              >
                                Análisis Hemeroteca
                              </Link>
                            )}
                            {iniciativa.urlPDF && (
                              <a
                                href={iniciativa.urlPDF}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 border border-gray-300 bg-white text-gray-700 font-sans-tech text-xs rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                              >
                                PDF oficial
                              </a>
                            )}
                            {iniciativa.urlPDFBackup && iniciativa.urlPDFBackup !== iniciativa.urlPDF && (
                              <a
                                href={iniciativa.urlPDFBackup}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 border border-gray-300 bg-white text-gray-700 font-sans-tech text-xs rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                              >
                                Copia PDF
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Vista desktop: Tabla */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200/70">
                <table className="min-w-full">
                  <thead className="bg-gray-50 border-b border-gray-200/70">
                    <tr>
                      <th className="w-8 px-2 py-3 text-center text-[10px] font-mono text-gray-400" title="Seleccionar para comparar">
                        <GitCompare size={13} className="mx-auto" />
                      </th>
                      <th className="w-6 px-1 py-3"></th>
                      <th className="px-4 py-3 text-left text-xs font-sans-tech font-medium text-gray-500 uppercase tracking-wider">
                        Iniciativa y ordenamiento
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-sans-tech font-medium text-gray-500 uppercase tracking-wider">
                        Proponente
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-sans-tech font-medium text-gray-500 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-sans-tech font-medium text-gray-500 uppercase tracking-wider">
                        Estado y rezago
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-sans-tech font-medium text-gray-500 uppercase tracking-wider">
                        Legislatura
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {iniciativasFiltradas.map((iniciativa, index) => {
                      const badge = getStatusBadge(iniciativa.status || iniciativa.estatus || '');
                      const isExpanded = expandedId === iniciativa.id;
                      const ord = ordenamientoAfectado(iniciativa);
                      const comision = comisionDe(iniciativa);
                      const rez = diasSinMovimiento(iniciativa);
                      const seleccionada = compararIds.includes(iniciativa.id);

                      return (
                        <Fragment key={iniciativa.id}>
                          <tr
                            className={`border-b border-gray-100 hover:bg-gray-50/80 cursor-pointer transition-colors ${
                              index % 2 === 0 ? 'bg-transparent' : 'bg-gray-50/30'
                            }`}
                            onClick={() => setExpandedId(isExpanded ? null : iniciativa.id)}
                          >
                            <td className="px-2 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={seleccionada}
                                onChange={() => toggleComparar(iniciativa.id)}
                                aria-label={`Comparar ${iniciativa.titulo}`}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              />
                            </td>
                            <td className="px-1 py-4 text-gray-400">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <FolioBadge folio={iniciativa.folio} size="sm" />
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-[11px] font-sans-tech font-medium">
                                  {ord.labelEs}
                                </span>
                                {iniciativa.articuloSlug && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-cyan-50 text-cyan-800 text-[10px] font-sans-tech font-medium">
                                    Hemeroteca
                                  </span>
                                )}
                              </div>
                              <div className="flex items-start gap-2">
                                <div className="text-gray-900 font-sans-tech font-medium flex-1 text-sm leading-snug">
                                  {iniciativa.titulo}
                                </div>
                                {iniciativa.estadoVerificacion === 'verificado' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                                    <ShieldCheck size={12} />
                                    Verificada
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500 mt-1 font-sans-tech">
                                {getTipoLabel(iniciativa.tipo)} · {etiquetaCamara(iniciativa.camara)}
                                {comision ? ` · Comisión: ${comision}` : ''}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900 font-sans-tech">
                              {iniciativa.proponente}
                              <div className="text-xs text-gray-400">{iniciativa.partido}</div>
                            </td>
                            <td className="px-4 py-4 text-xs text-gray-600 font-mono whitespace-nowrap">
                              {formatFecha(iniciativa.fecha)}
                            </td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium font-sans-tech border ${badge.color}`}>
                                {badge.text}
                              </span>
                              {!rez.cerrada && (
                                <div className={`text-[11px] mt-1 font-sans-tech ${rez.estancada ? 'text-amber-700 font-medium' : 'text-gray-400'}`}>
                                  {rez.etiquetaEs}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-4 text-xs text-gray-500 font-mono whitespace-nowrap">
                              <div>{iniciativa.legislatura || '—'}</div>
                              <div className="text-[11px] font-sans-tech text-gray-400">{entidadDe(iniciativa)}</div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr>
                              <td colSpan={7} className="p-0 bg-gray-50/80 border-t border-gray-200/60">
                                <div className="flex">
                                  <div className="w-1 bg-blue-500"></div>
                                  <div className="p-6 w-full pl-12">
                                    <div className="mb-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                      <div>
                                        <span className="block font-sans-tech font-semibold text-gray-400 uppercase mb-1">Ordenamiento</span>
                                        <span className="text-gray-900 font-sans-tech font-medium">{ord.labelEs}</span>
                                      </div>
                                      <div>
                                        <span className="block font-sans-tech font-semibold text-gray-400 uppercase mb-1">Comisión</span>
                                        <span className="text-gray-900 font-sans-tech">{comision || 'Sin turno documentado'}</span>
                                      </div>
                                      <div>
                                        <span className="block font-sans-tech font-semibold text-gray-400 uppercase mb-1">Entidad / Cámara</span>
                                        <span className="text-gray-900 font-sans-tech">{entidadDe(iniciativa)} · {etiquetaCamara(iniciativa.camara)}</span>
                                      </div>
                                      <div>
                                        <span className="block font-sans-tech font-semibold text-gray-400 uppercase mb-1">Seguimiento</span>
                                        <span className={`font-sans-tech ${rez.estancada ? 'text-amber-700 font-medium' : 'text-gray-800'}`}>{rez.etiquetaEs}</span>
                                      </div>
                                    </div>

                                    {iniciativa.descripcion && (
                                      <div className="mb-4">
                                        <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-1.5">Descripción</h4>
                                        <p className="text-gray-700 text-sm font-sans-tech leading-relaxed max-w-4xl">
                                          {iniciativa.descripcion}
                                        </p>
                                      </div>
                                    )}

                                    {iniciativa.resumen && iniciativa.resumen !== iniciativa.descripcion && (
                                      <div className="mb-4">
                                        <h4 className="text-xs font-sans-tech font-medium text-gray-400 uppercase tracking-wider mb-1.5">Resumen de la propuesta</h4>
                                        <p className="text-gray-700 text-sm font-sans-tech leading-relaxed max-w-4xl">
                                          {iniciativa.resumen}
                                        </p>
                                      </div>
                                    )}

                                    {iniciativa.categoriasImpacto && iniciativa.categoriasImpacto.length > 0 && (
                                      <div className="mb-4 flex flex-wrap gap-1.5">
                                        {iniciativa.categoriasImpacto.map((cat) => (
                                          <span key={cat} className="px-2.5 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 border border-slate-200">
                                            {getCategoriaLabel(cat)}
                                          </span>
                                        ))}
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-gray-200/70">
                                      <Link
                                        href={`/legislacion/${iniciativa.id}`}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white font-sans-tech text-xs uppercase tracking-wider hover:bg-blue-700 transition-colors rounded-lg"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        Ver expediente completo →
                                      </Link>
                                      {iniciativa.articuloSlug && (
                                        <Link
                                          href={`/hemeroteca/${iniciativa.articuloSlug}`}
                                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cyan-50 border border-cyan-200 text-cyan-800 font-sans-tech text-xs font-medium hover:bg-cyan-100 transition-colors rounded-lg"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <BookOpen size={13} />
                                          Leer síntesis en Hemeroteca
                                        </Link>
                                      )}
                                      {iniciativa.urlPDF && (
                                        <a
                                          href={iniciativa.urlPDF}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-gray-300 bg-white text-gray-700 font-sans-tech text-xs hover:border-blue-400 hover:text-blue-700 transition-colors rounded-lg"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Download size={13} />
                                          PDF oficial
                                        </a>
                                      )}
                                      {iniciativa.urlPDFBackup && iniciativa.urlPDFBackup !== iniciativa.urlPDF && (
                                        <a
                                          href={iniciativa.urlPDFBackup}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-gray-300 bg-white text-gray-700 font-sans-tech text-xs hover:border-blue-400 hover:text-blue-700 transition-colors rounded-lg"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <Download size={13} />
                                          Copia de respaldo (PDF)
                                        </a>
                                      )}
                                      {iniciativa.urlGaceta && /^https?:\/\//i.test(iniciativa.urlGaceta) && (
                                        <a
                                          href={iniciativa.urlGaceta}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-gray-600 hover:text-blue-700"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          <ExternalLink size={13} />
                                          Gaceta
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Footer info */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-6 pt-4 border-t border-gray-200/50 text-xs font-sans-tech text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Rastreo determinista en Gacetas de Diputados, Senado y SIL · cobertura estatal progresiva</span>
            </div>
            <Link href="/metodologia" className="font-mono text-blue-600 hover:underline">
              Metodología y cobertura →
            </Link>
          </div>
        </div>
      </section>

      {comparadorAbierto && (
        <ComparadorIniciativas
          iniciativas={iniciativasComparadas}
          onRemove={(id) => setCompararIds((prev) => prev.filter((x) => x !== id))}
          onClear={() => {
            setCompararIds([]);
            setComparadorAbierto(false);
          }}
          onClose={() => setComparadorAbierto(false)}
          locale="es"
        />
      )}
    </div>
  );
}
