'use client';

import DetalleEnBreve, { hrefDeFuente } from '@/components/DetalleEnBreve';

// Twin en inglés de app/legislacion/[id]/page.tsx — misma estructura JSX, mismos
// hooks/clases Tailwind; solo cambia el texto visible y las fuentes de traducción
// (overlay 'iniciativas' + 'eventos-iniciativa' vía /api/i18n, ESTATUS_INICIATIVA_EN,
// TEMATICA_EN, dict('en')). Los campos de datos sin overlay (fuente.tipo, analisis,
// evento.resultado) se quedan en español como fallback — igual que el original.

import { useEffect, useState } from 'react';
import { ZONA_FECHAS } from '@/lib/utils';
import { IniciativaStatus, CategoriaTema } from '@/types';
import { entidadDe, etiquetaCamara } from '@/lib/camaras';
import { ordenamientoAfectado, comisionDe, diasSinMovimiento } from '@/lib/legislacion-meta';
import NivelConfianzaBadgeEn from '@/components/NivelConfianzaBadgeEn';
import NivelRevisionBadge, { type NivelRevisionTipo } from '@/components/NivelRevisionBadge';
import FolioBadge from '@/components/FolioBadge';
import CitaYCorreccion from '@/components/CitaYCorreccion';
import ExpedientesRelacionados from '@/components/ExpedientesRelacionados';
import { ESTATUS_INICIATIVA_EN, tematicaEn } from '@/lib/i18n/labels-en';
import { fetchOverlayEn, aplicarOverlayDoc, type OverlayEn } from '@/lib/i18n/client';
import { ArrowLeft, Scale, Calendar, User, Building, FileText, ExternalLink, AlertCircle, ShieldCheck, Clock, Download } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';


// Type for the API response (date as ISO string)
interface IniciativaAPI {
  id: string;
  folio?: string;
  numero?: number;
  titulo: string;
  proponente: string;
  partido: string;
  fecha: string;
  updatedAt?: string;
  legislatura: string;
  camara: string;
  entidadFederativa?: string;
  comision?: string;
  descripcion: string;
  resumen?: string;
  status?: IniciativaStatus;
  estatus?: IniciativaStatus;
  tipo: string;
  tematicas?: string[];
  temas?: string[];
  categoriaTema?: CategoriaTema;
  categoriasImpacto?: string[];
  urlGaceta?: string;
  urlPDF?: string;
  urlPDFBackup?: string;
  articuloSlug?: string;
  resumenAgente?: string;
  nivelRevision?: NivelRevisionTipo;
  deteccion?: {
    metodo?: string;
    relevancia?: string;
    menciones?: number | null;
    evidencia?: string;
    cuerpoNoDisponible?: boolean;
  };
  eventos?: Array<{
    fecha: string;
    tipo: string;
    descripcion: string;
    resultado?: string;
    fuente?: string;
  }>;
  fuentes?: Array<{
    titulo: string;
    url: string;
    tipo: string;
  }>;
  estadoVerificacion?: 'verificado' | 'revision' | 'pendiente';
  fechaVerificacion?: string;
  analisis?: {
    titulo?: string;
    cuerpo: string;
    fuente?: { autor?: string; titulo?: string; publicacion?: string; url: string };
  };
}

// Shape of the 'eventos-iniciativa' overlay entry: a positional list of
// translated event descriptions (same order/length as iniciativa.eventos),
// keyed by iniciativa id — not by a per-event id, since events don't have one.
interface EventosIniciativaOverlayEntry {
  eventos?: string[];
}

function traducirEventos(
  eventos: IniciativaAPI['eventos'],
  overlay: OverlayEn,
  iniciativaId: string
): IniciativaAPI['eventos'] {
  if (!eventos || eventos.length === 0) return eventos;
  const traducciones = (overlay[iniciativaId] as EventosIniciativaOverlayEntry | undefined)?.eventos;
  if (!traducciones) return eventos;
  return eventos.map((evento, idx) => ({
    ...evento,
    descripcion: traducciones[idx] ?? evento.descripcion,
  }));
}

// English labels for the small, known set of legislative event types seen in
// production data. Unknown types fall back to the raw code (underscores
// replaced by spaces), same graceful degradation as the Spanish original.
const EVENTO_TIPO_EN: Record<string, string> = {
  presentacion: 'Introduction',
  turno: 'Referral',
  turnado_comision: 'Referral to committee',
  dictamen: 'Committee report',
  aprobacion: 'Approval',
  inicio_proceso: 'Process initiated',
  impugnacion: 'Legal challenge',
  validacion_scjn: 'SCJN validation',
};

export default function IniciativaDetallePageEn() {
  const params = useParams();
  const [iniciativa, setIniciativa] = useState<IniciativaAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIniciativa = async () => {
      if (!params.id) return;
      const id = params.id as string;

      try {
        const [response, overlayIniciativas, overlayEventos] = await Promise.all([
          fetch(`/api/iniciativas/${id}`),
          fetchOverlayEn('iniciativas'),
          fetchOverlayEn('eventos-iniciativa'),
        ]);

        if (!response.ok) {
          throw new Error('Bill not found');
        }

        const data = await response.json();
        const base: IniciativaAPI = data.iniciativa;
        const traducida = aplicarOverlayDoc<IniciativaAPI>(base, overlayIniciativas, id);

        setIniciativa({
          ...traducida,
          eventos: traducirEventos(base.eventos, overlayEventos, id),
        });
      } catch (error) {
        console.error('Error fetching iniciativa:', error);
        setError(error instanceof Error ? error.message : 'Error loading the bill');
      } finally {
        setLoading(false);
      }
    };

    fetchIniciativa();
  }, [params.id]);

  const getStatusBadge = (status: IniciativaStatus | string) => {
    const badges: Record<string, { text: string; color: string }> = {
      'sin_turno_confirmado': { text: ESTATUS_INICIATIVA_EN.sin_turno_confirmado, color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_comisiones': { text: ESTATUS_INICIATIVA_EN.en_comisiones, color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'en_comision': { text: ESTATUS_INICIATIVA_EN.en_comisiones, color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'turnada': { text: ESTATUS_INICIATIVA_EN.turnada, color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'dictaminada': { text: 'Reported out of committee', color: 'bg-orange-100 text-orange-700 border-orange-200' },
      'presentada': { text: ESTATUS_INICIATIVA_EN.presentada, color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'presentado': { text: ESTATUS_INICIATIVA_EN.presentado, color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'recibida': { text: ESTATUS_INICIATIVA_EN.recibida, color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'en_elaboracion': { text: ESTATUS_INICIATIVA_EN.en_elaboracion, color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_preparacion': { text: 'In preparation', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_proceso': { text: ESTATUS_INICIATIVA_EN.en_proceso, color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_discusion': { text: ESTATUS_INICIATIVA_EN.en_discusion, color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'aprobada': { text: ESTATUS_INICIATIVA_EN.aprobada, color: 'bg-green-100 text-green-700 border-green-200' },
      'aprobada_camara': { text: 'Approved by chamber', color: 'bg-green-100 text-green-700 border-green-200' },
      'publicada': { text: `${ESTATUS_INICIATIVA_EN.publicada}`, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      'vigente': { text: 'In force', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      'rechazada': { text: ESTATUS_INICIATIVA_EN.rechazada, color: 'bg-red-100 text-red-700 border-red-200' },
      'desechada_termino': { text: ESTATUS_INICIATIVA_EN.desechada_termino, color: 'bg-gray-100 text-gray-700 border-gray-200' },
      'desechada': { text: 'Discarded', color: 'bg-gray-100 text-gray-700 border-gray-200' },
      'archivada': { text: ESTATUS_INICIATIVA_EN.archivada, color: 'bg-gray-100 text-gray-600 border-gray-200' },
      'retirada': { text: 'Withdrawn', color: 'bg-gray-100 text-gray-600 border-gray-200' },
    };
    const norm = (status || '').toString().toLowerCase().trim();
    // Neutral fallback: shows the raw status in gray instead of mislabeling it
    // as "In committee" (which made published laws look like they were still
    // in process).
    return badges[norm] || { text: norm ? norm.replace(/_/g, ' ') : 'Status not documented', color: 'bg-gray-100 text-gray-600 border-gray-200' };
  };

  const formatFecha = (fechaISO: string) => {
    const date = new Date(fechaISO);
    return date.toLocaleDateString('en-US', { timeZone: ZONA_FECHAS,
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getTipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      'ley_federal': 'Federal AI Law',
      'reforma_constitucional': 'Constitutional Reform',
      'reforma_codigo_penal': 'Reform to the Código Penal Federal (Federal Criminal Code)',
      'reforma_educacion': 'Reform to the Ley de Educación (Education Law)',
      'reforma_salud': 'Reform to the Ley de Salud (Health Law)',
      'reforma_derechos_autor': 'Reform to the Ley de Derechos de Autor (Copyright Law)',
      'reforma_violencia_mujer': 'Reform to the Ley de Violencia contra la Mujer (Law on Violence Against Women)',
      'reforma_trabajo': 'Reform to the Ley Federal del Trabajo (Federal Labor Law)',
      'reforma_telecomunicaciones': 'Reform to the Ley de Telecomunicaciones (Telecommunications Law)',
      'reforma_otra': 'Reform to another law'
    };
    return labels[tipo] || tipo;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading bill...</div>
      </div>
    );
  }

  if (error || !iniciativa) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">{error || 'Bill not found'}</p>
          <Link href="/en/legislacion" className="text-blue-500 hover:underline mt-2 inline-block">
            Back to the list
          </Link>
        </div>
      </div>
    );
  }

  const badge = getStatusBadge(iniciativa.status || iniciativa.estatus || '');
  const ord = ordenamientoAfectado(iniciativa);
  const comision = comisionDe(iniciativa);
  const rez = diasSinMovimiento(iniciativa);
  const entidad = entidadDe(iniciativa);
  const nivelRevision: NivelRevisionTipo =
    iniciativa.nivelRevision ||
    (iniciativa.analisis || iniciativa.articuloSlug
      ? 'editorial'
      : iniciativa.estadoVerificacion === 'verificado'
      ? 'verificado_ia'
      : iniciativa.estadoVerificacion === 'revision'
      ? 'revision'
      : 'automatizado');
  const gacetaHref = hrefDeFuente(iniciativa.urlGaceta);
  const pdfOficial = hrefDeFuente(iniciativa.urlPDF);
  const pdfRespaldo = hrefDeFuente(iniciativa.urlPDFBackup);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Back button */}
          <Link
            href="/en/legislacion"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-500 transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Back to the list
          </Link>

          {/* Number badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 border border-gray-200 rounded-sm mb-4">
            <Scale className="w-4 h-4 text-gray-600" />
            <span className="font-mono text-sm text-gray-600">Bill{typeof iniciativa.numero === 'number' ? ` #${iniciativa.numero}` : ''}</span>
          </div>

          {/* Title */}
          <h1 className="font-serif text-3xl md:text-4xl text-gray-900 mb-4 leading-tight">
            {iniciativa.titulo}
          </h1>

          {/* Status badge */}
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <span className={`inline-flex items-center px-3.5 py-1.5 rounded-sm text-sm font-sans border ${badge.color}`}>
              {badge.text}
            </span>
            <NivelConfianzaBadgeEn item={iniciativa} size="md" />
            <NivelRevisionBadge nivel={nivelRevision} fechaActualizacion={iniciativa.fechaVerificacion || iniciativa.updatedAt} locale="en" />
            <FolioBadge folio={iniciativa.folio} locale="en" />
            {!rez.cerrada && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-sans border ${rez.estancada ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                <Clock size={13} />
                {rez.etiquetaEn}
              </span>
            )}
          </div>

          {iniciativa.deteccion?.cuerpoNoDisponible && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-900">
              <strong>Documentary note:</strong> The Gazette published the bill body as a scanned image without text layer; only the official heading could be parsed.
            </div>
          )}

          {iniciativa.estadoVerificacion === 'verificado' && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span className="font-sans font-bold text-emerald-800 text-sm">Automated verification — pending human review</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                This record was cross-checked automatically against official congressional and SIL sources. Human review is noted once documented in the record.
              </p>
              {iniciativa.fechaVerificacion && (
                <p className="text-xs text-emerald-700 mt-1.5 font-mono">
                  Last verified: {new Date(iniciativa.fechaVerificacion).toLocaleDateString('en-US', { timeZone: ZONA_FECHAS,
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
            </div>
          )}

          {/* Metadata grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 border border-gray-200 rounded-sm">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Sponsor
                </div>
                <div className="text-sm text-gray-900">{iniciativa.proponente || 'Not recorded'}</div>
                {iniciativa.partido && <div className="text-xs text-gray-600">{iniciativa.partido}</div>}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Date introduced
                </div>
                <div className="text-sm text-gray-900">{formatFecha(iniciativa.fecha)}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Chamber &amp; jurisdiction
                </div>
                <div className="text-sm text-gray-900">{etiquetaCamara(iniciativa.camara)}</div>
                <div className="text-xs text-gray-600">{entidad} · {iniciativa.legislatura}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Scale className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Affected statute
                </div>
                <div className="text-sm text-gray-900 font-medium">{ord.labelEn}</div>
                <div className="text-xs text-gray-600">{getTipoLabel(iniciativa.tipo)}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 md:col-span-2">
              <FileText className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Committee referral
                </div>
                <div className="text-sm text-gray-900">{comision || 'No committee referral recorded in this file'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <DetalleEnBreve
          kind="Legislative proposal"
          title="What it proposes"
          summary={iniciativa.descripcion}
          fallback="No proposal summary is recorded."
          statusTitle="Where it stands"
          status={badge.text}
          context={
            <>
              <p>Status on record. A proposal that has been introduced or referred is not a law in force.</p>
              {hrefDeFuente(iniciativa.urlGaceta) && (
                <a href={hrefDeFuente(iniciativa.urlGaceta)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-medium text-blue-800 underline underline-offset-4">
                  Read the source document
                </a>
              )}
            </>
          }
        />

        {/* Link to the archive record (verified summary + copy of the document) */}
        {iniciativa.articuloSlug && (
          <Link
            href={`/en/hemeroteca/${iniciativa.articuloSlug}`}
            className="flex items-center gap-3 bg-cyan-50 border border-cyan-200 rounded-sm p-4 hover:border-cyan-400 transition-colors"
          >
            <FileText className="w-5 h-5 text-cyan-700 flex-shrink-0" />
            <span className="font-sans text-sm text-cyan-900">
              Read the verified summary and download the original document in the Archive →
            </span>
          </Link>
        )}

        {/* Analysis · Consequences (Observatory editorial) */}
        {iniciativa.analisis && (
          <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-200 rounded-sm p-6">
            <div className="flex items-center gap-3 mb-3">
              <Scale className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              <h2 className="font-serif text-2xl text-gray-900">
                {iniciativa.analisis.titulo || 'Analysis · Consequences'}
              </h2>
            </div>
            <p className="font-sans text-gray-700 leading-relaxed whitespace-pre-line">
              {iniciativa.analisis.cuerpo}
            </p>
            {iniciativa.analisis.fuente?.url && (
              <a
                href={iniciativa.analisis.fuente.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-start gap-2 text-indigo-600 hover:text-indigo-700 transition-colors text-sm font-medium"
              >
                <ExternalLink size={15} className="flex-shrink-0 mt-0.5" />
                <span>
                  In-depth analysis
                  {iniciativa.analisis.fuente.autor ? `: ${iniciativa.analisis.fuente.autor}` : ''}
                  {iniciativa.analisis.fuente.titulo ? `, “${iniciativa.analisis.fuente.titulo}”` : ''}
                  {iniciativa.analisis.fuente.publicacion ? ` — ${iniciativa.analisis.fuente.publicacion}` : ''}
                </span>
              </a>
            )}
          </div>
        )}

        {iniciativa.resumen && iniciativa.resumen !== iniciativa.descripcion && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-3">Proposal summary</h2>
            <p className="font-sans text-sm text-gray-700 leading-relaxed whitespace-pre-line">{iniciativa.resumen}</p>
          </div>
        )}

        {iniciativa.deteccion?.evidencia && (
          <div className="bg-slate-50 border border-slate-200 rounded-sm p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Evidence excerpt from official filing
            </h2>
            <p className="font-sans text-sm text-slate-700 leading-relaxed italic">
              &ldquo;{iniciativa.deteccion.evidencia}&rdquo;
            </p>
          </div>
        )}

        {/* Topics */}
        {((iniciativa.tematicas && iniciativa.tematicas.length > 0) ||
          (iniciativa.categoriasImpacto && iniciativa.categoriasImpacto.length > 0)) && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Topics &amp; impact</h2>
            <div className="flex flex-wrap gap-2">
              {(iniciativa.tematicas || []).map((tematica, index) => (
                <span
                  key={`t-${index}`}
                  className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-sm text-sm font-sans"
                >
                  {tematicaEn(tematica)}
                </span>
              ))}
              {(iniciativa.categoriasImpacto || []).map((cat, index) => (
                <span
                  key={`c-${index}`}
                  className="px-3 py-1 bg-slate-50 text-slate-700 border border-slate-200 rounded-sm text-sm font-sans"
                >
                  {tematicaEn(cat)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Agent summary */}
        {iniciativa.resumenAgente && (
          <div className="bg-amber-50 border border-amber-200 rounded-sm p-6">
            <div className="flex items-start gap-3 mb-3">
              <span className="text-2xl">🤖</span>
              <h2 className="font-serif text-xl text-gray-900">Agent Summary</h2>
            </div>
            <p className="font-sans text-gray-700 leading-relaxed whitespace-pre-line">
              {iniciativa.resumenAgente}
            </p>
          </div>
        )}

        {/* Event timeline */}
        {iniciativa.eventos && iniciativa.eventos.length > 0 ? (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-6">Legislative timeline</h2>
            <div className="space-y-4">
              {iniciativa.eventos.map((evento, index) => (
                <div key={index} className="grid gap-1 border-b border-gray-200 pb-4 last:border-0 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-4">
                  <div className="flex-shrink-0 w-24 font-mono text-sm text-gray-500">
                    {evento.fecha && Number.isFinite(Date.parse(evento.fecha)) ? formatFecha(evento.fecha) : 'No date recorded'}
                  </div>
                  <div className="flex-1">
                    <div className="font-sans text-sm font-semibold text-gray-900 mb-1 capitalize">
                      {EVENTO_TIPO_EN[evento.tipo] || (evento.tipo || 'event').replaceAll('_', ' ')}
                    </div>
                    <p className="font-sans text-sm text-gray-700">{evento.descripcion}</p>
                    {evento.resultado && (
                      <p className="font-sans text-sm text-gray-600 mt-1 italic">{evento.resultado}</p>
                    )}
                    {hrefDeFuente(evento.fuente) ? (
                      <a href={hrefDeFuente(evento.fuente)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-blue-800 underline underline-offset-4">
                        Source for this step
                      </a>
                    ) : typeof evento.fuente === 'string' && evento.fuente.trim() && (
                      <p className="mt-2 break-words text-sm text-gray-600">Source: {evento.fuente}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <section className="border-y border-slate-200 bg-white p-6">
            <h2 className="mb-2 font-serif text-2xl text-gray-900">Legislative timeline</h2>
            <p className="text-sm text-gray-600">The record does not list individual dates and sources for additional legislative steps.</p>
          </section>
        )}

        {/* Sources */}
        {iniciativa.fuentes && iniciativa.fuentes.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Sources</h2>
            <div className="space-y-3">
              {iniciativa.fuentes.map((fuente, index) => (
                <a
                  key={index}
                  href={fuente.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-blue-500 hover:text-blue-600 transition-colors"
                >
                  <ExternalLink size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-sans text-sm">{fuente.titulo || fuente.url}</span>
                    {fuente.tipo && <span className="text-xs text-gray-500 ml-2">({fuente.tipo})</span>}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Official Links */}
        {(gacetaHref || pdfOficial || pdfRespaldo) && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Official Documents &amp; Links</h2>
            <div className="flex flex-wrap gap-3">
              {gacetaHref && (
                <a
                  href={gacetaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 transition-colors text-sm font-medium"
                >
                  <ExternalLink size={15} />
                  View in Parliamentary Gazette / SIL
                </a>
              )}
              {pdfOficial && (
                <a
                  href={pdfOficial}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors text-sm font-medium"
                >
                  <Download size={15} />
                  Official PDF
                </a>
              )}
              {pdfRespaldo && pdfRespaldo !== pdfOficial && (
                <a
                  href={pdfRespaldo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  <Download size={15} />
                  Preserved PDF copy
                </a>
              )}
            </div>
          </div>
        )}

        <ExpedientesRelacionados
          origen={{
            id: iniciativa.id,
            pilar: 'iniciativa',
            titulo: iniciativa.titulo,
            proponente: iniciativa.proponente,
            temas: [...(iniciativa.tematicas || []), ...(iniciativa.temas || []), iniciativa.categoriaTema].filter(Boolean) as string[],
            texto: `${iniciativa.descripcion || ''} ${iniciativa.resumen || ''}`,
          }}
          locale="en"
        />

        <CitaYCorreccion
          titulo={iniciativa.titulo}
          ruta={`/en/legislacion/${iniciativa.id}`}
          folio={iniciativa.folio}
          fechaReferencia={iniciativa.fecha}
          tipoRegistro="iniciativa"
          locale="en"
        />
      </section>
    </div>
  );
}
