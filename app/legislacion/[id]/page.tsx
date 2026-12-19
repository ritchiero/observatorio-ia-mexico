'use client';

import DetalleEnBreve, { hrefDeFuente } from '@/components/DetalleEnBreve';

import { useEffect, useState } from 'react';
import { ZONA_FECHAS } from '@/lib/utils';
import { IniciativaStatus, CATEGORIAS_TEMA, CategoriaTema } from '@/types';
import { entidadDe, etiquetaCamara } from '@/lib/camaras';
import { ordenamientoAfectado, comisionDe, diasSinMovimiento } from '@/lib/legislacion-meta';
import NivelConfianzaBadge from '@/components/NivelConfianzaBadge';
import NivelRevisionBadge, { type NivelRevisionTipo } from '@/components/NivelRevisionBadge';
import FolioBadge from '@/components/FolioBadge';
import CitaYCorreccion from '@/components/CitaYCorreccion';
import ExpedientesRelacionados from '@/components/ExpedientesRelacionados';
import { ArrowLeft, Scale, Calendar, User, Building, FileText, ExternalLink, AlertCircle, ShieldCheck, Clock, Download } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';


// Tipo para la respuesta del API (fecha como string ISO)
interface IniciativaAPI {
  id: string;
  folio?: string; // Folio de expediente (LEG-AAAA-NNN)
  numero?: number;
  titulo: string;
  proponente: string;
  partido: string;
  fecha: string; // ISO string, no Timestamp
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
    fecha: string; // ISO string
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
  // Verificación con IA
  estadoVerificacion?: 'verificado' | 'revision' | 'pendiente';
  fechaVerificacion?: string;
  // Análisis editorial del Observatorio (opcional)
  analisis?: {
    titulo?: string;
    cuerpo: string;
    fuente?: { autor?: string; titulo?: string; publicacion?: string; url: string };
  };
}

export default function IniciativaDetallePage() {
  const params = useParams();
  const [iniciativa, setIniciativa] = useState<IniciativaAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIniciativa = async () => {
      if (!params.id) return;
      
      try {
        const response = await fetch(`/api/iniciativas/${params.id}`);
        
        if (!response.ok) {
          throw new Error('Iniciativa no encontrada');
        }
        
        const data = await response.json();
        setIniciativa(data.iniciativa);
      } catch (error) {
        console.error('Error fetching iniciativa:', error);
        setError(error instanceof Error ? error.message : 'Error al cargar la iniciativa');
      } finally {
        setLoading(false);
      }
    };

    fetchIniciativa();
  }, [params.id]);

  const getStatusBadge = (status: IniciativaStatus | string) => {
    const badges: Record<string, { text: string; color: string }> = {
      'sin_turno_confirmado': { text: 'Sin turno confirmado', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_comisiones': { text: 'En comisiones', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'en_comision': { text: 'En comisión', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'turnada': { text: 'Turnada a comisión', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
      'dictaminada': { text: 'Dictaminada', color: 'bg-orange-100 text-orange-700 border-orange-200' },
      'presentada': { text: 'Presentada', color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'presentado': { text: 'Presentada', color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'recibida': { text: 'Recibida', color: 'bg-sky-100 text-sky-700 border-sky-200' },
      'en_elaboracion': { text: 'En elaboración', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_preparacion': { text: 'En preparación', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_proceso': { text: 'En proceso', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      'en_discusion': { text: 'En discusión', color: 'bg-blue-100 text-blue-700 border-blue-200' },
      'aprobada': { text: 'Aprobada', color: 'bg-green-100 text-green-700 border-green-200' },
      'aprobada_camara': { text: 'Aprobada en cámara', color: 'bg-green-100 text-green-700 border-green-200' },
      'publicada': { text: 'Publicada', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      'vigente': { text: 'Vigente', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
      'rechazada': { text: 'Rechazada', color: 'bg-red-100 text-red-700 border-red-200' },
      'desechada_termino': { text: 'Desechada por término de legislatura', color: 'bg-gray-100 text-gray-700 border-gray-200' },
      'desechada': { text: 'Desechada', color: 'bg-gray-100 text-gray-700 border-gray-200' },
      'archivada': { text: 'Archivada', color: 'bg-gray-100 text-gray-600 border-gray-200' },
      'retirada': { text: 'Retirada', color: 'bg-gray-100 text-gray-600 border-gray-200' },
    };
    const norm = (status || '').toString().toLowerCase().trim();
    // Fallback neutral: muestra el estatus crudo en gris en vez de etiquetar
    // de más como "En comisiones" (lo que hacía pasar leyes publicadas por en trámite).
    return badges[norm] || { text: norm ? norm.replace(/_/g, ' ') : 'Estado no documentado', color: 'bg-gray-100 text-gray-600 border-gray-200' };
  };

  const formatFecha = (fechaISO: string) => {
    const date = new Date(fechaISO);
    return date.toLocaleDateString('es-MX', { timeZone: ZONA_FECHAS, 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getTipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      'ley_federal': 'Ley Federal de IA',
      'reforma_constitucional': 'Reforma Constitucional',
      'reforma_codigo_penal': 'Reforma al Código Penal Federal',
      'reforma_educacion': 'Reforma a Ley de Educación',
      'reforma_salud': 'Reforma a Ley de Salud',
      'reforma_derechos_autor': 'Reforma a Ley de Derechos de Autor',
      'reforma_violencia_mujer': 'Reforma a Ley de Violencia contra la Mujer',
      'reforma_trabajo': 'Reforma a Ley Federal del Trabajo',
      'reforma_telecomunicaciones': 'Reforma a Ley de Telecomunicaciones',
      'reforma_otra': 'Reforma a otra ley'
    };
    return labels[tipo] || tipo;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Cargando iniciativa...</div>
      </div>
    );
  }

  if (error || !iniciativa) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">{error || 'Iniciativa no encontrada'}</p>
          <Link href="/legislacion" className="text-blue-500 hover:underline mt-2 inline-block">
            Volver al listado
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
            href="/legislacion"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-blue-500 transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Volver al listado
          </Link>

          {/* Badge de número */}
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 border border-gray-200 rounded-sm mb-4">
            <Scale className="w-4 h-4 text-gray-600" />
            <span className="font-mono text-sm text-gray-600">Iniciativa{typeof iniciativa.numero === 'number' ? ` #${iniciativa.numero}` : ''}</span>
          </div>

          {/* Título */}
          <h1 className="font-serif text-3xl md:text-4xl text-gray-900 mb-4 leading-tight">
            {iniciativa.titulo}
          </h1>

          {/* Status badge */}
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <span className={`inline-flex items-center px-3.5 py-1.5 rounded-sm text-sm font-sans border ${badge.color}`}>
              {badge.text}
            </span>
            <NivelConfianzaBadge item={iniciativa} size="md" />
            <NivelRevisionBadge nivel={nivelRevision} fechaActualizacion={iniciativa.fechaVerificacion || iniciativa.updatedAt} locale="es" />
            <FolioBadge folio={iniciativa.folio} />
            {!rez.cerrada && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-sans border ${rez.estancada ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                <Clock size={13} />
                {rez.etiquetaEs}
              </span>
            )}
          </div>

          {iniciativa.deteccion?.cuerpoNoDisponible && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-900">
              <strong>Nota documental:</strong> La Gaceta publicó el articulado como imagen escaneada sin capa de texto; se evaluó el título oficial y falta cotejar el texto completo.
            </div>
          )}

          {iniciativa.estadoVerificacion === 'verificado' && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-sm">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span className="font-sans font-bold text-emerald-800 text-sm">Verificación automatizada — pendiente de auditoría humana</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Esta ficha fue contrastada de forma automatizada contra fuentes oficiales del Congreso y del SIL. La revisión por una persona se indicará en el expediente cuando quede documentada.
              </p>
              {iniciativa.fechaVerificacion && (
                <p className="text-xs text-emerald-700 mt-1.5 font-mono">
                  Última verificación: {new Date(iniciativa.fechaVerificacion).toLocaleDateString('es-MX', { timeZone: ZONA_FECHAS,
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
                  Proponente
                </div>
                <div className="text-sm text-gray-900">{iniciativa.proponente || 'No registrado'}</div>
                {iniciativa.partido && <div className="text-xs text-gray-600">{iniciativa.partido}</div>}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Fecha de presentación
                </div>
                <div className="text-sm text-gray-900">{formatFecha(iniciativa.fecha)}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Cámara y entidad
                </div>
                <div className="text-sm text-gray-900">{etiquetaCamara(iniciativa.camara)}</div>
                <div className="text-xs text-gray-600">{entidad} · {iniciativa.legislatura}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Scale className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Ordenamiento afectado
                </div>
                <div className="text-sm text-gray-900 font-medium">{ord.labelEs}</div>
                <div className="text-xs text-gray-600">{getTipoLabel(iniciativa.tipo)}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 md:col-span-2">
              <FileText className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-sans uppercase tracking-wider text-gray-500 mb-1">
                  Comisión de turno
                </div>
                <div className="text-sm text-gray-900">{comision || 'Sin turno a comisión documentado en la ficha'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="max-w-4xl mx-auto px-6 py-12 space-y-8">
        <DetalleEnBreve
          kind="Iniciativa legislativa"
          title="Qué propone"
          summary={iniciativa.descripcion}
          fallback="La ficha no incluye una síntesis de la propuesta."
          statusTitle="En qué va"
          status={badge.text}
          context={
            <>
              <p>Estado registrado en la ficha. Una iniciativa presentada o turnada no es una norma vigente.</p>
              {hrefDeFuente(iniciativa.urlGaceta) && (
                <a href={hrefDeFuente(iniciativa.urlGaceta)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-medium text-blue-800 underline underline-offset-4">
                  Consultar el documento de origen
                </a>
              )}
            </>
          }
        />

        {/* Enlace a la ficha de hemeroteca (síntesis + copia del documento) */}
        {iniciativa.articuloSlug && (
          <Link
            href={`/hemeroteca/${iniciativa.articuloSlug}`}
            className="flex items-center gap-3 bg-cyan-50 border border-cyan-200 rounded-sm p-4 hover:border-cyan-400 transition-colors"
          >
            <FileText className="w-5 h-5 text-cyan-700 flex-shrink-0" />
            <span className="font-sans text-sm text-cyan-900">
              Leer la síntesis verificada y descargar el documento original en la Hemeroteca →
            </span>
          </Link>
        )}

        {/* Análisis · Consecuencias (editorial del Observatorio) */}
        {iniciativa.analisis && (
          <div className="bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-200 rounded-sm p-6">
            <div className="flex items-center gap-3 mb-3">
              <Scale className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              <h2 className="font-serif text-2xl text-gray-900">
                {iniciativa.analisis.titulo || 'Análisis · Consecuencias'}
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
                  Análisis a profundidad
                  {iniciativa.analisis.fuente.autor ? `: ${iniciativa.analisis.fuente.autor}` : ''}
                  {iniciativa.analisis.fuente.titulo ? `, “${iniciativa.analisis.fuente.titulo}”` : ''}
                  {iniciativa.analisis.fuente.publicacion ? ` — ${iniciativa.analisis.fuente.publicacion}` : ''}
                </span>
              </a>
            )}
          </div>
        )}

        {/* Resumen de la propuesta (cuando es distinto de descripción) */}
        {iniciativa.resumen && iniciativa.resumen !== iniciativa.descripcion && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-3">Resumen de la propuesta</h2>
            <p className="font-sans text-sm text-gray-700 leading-relaxed whitespace-pre-line">{iniciativa.resumen}</p>
          </div>
        )}

        {/* Evidencia de detección en cuerpo */}
        {iniciativa.deteccion?.evidencia && (
          <div className="bg-slate-50 border border-slate-200 rounded-sm p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Fragmento de evidencia detectado en el texto oficial
            </h2>
            <p className="font-sans text-sm text-slate-700 leading-relaxed italic">
              &ldquo;{iniciativa.deteccion.evidencia}&rdquo;
            </p>
          </div>
        )}

        {/* Temáticas y categorías */}
        {((iniciativa.tematicas && iniciativa.tematicas.length > 0) ||
          (iniciativa.categoriasImpacto && iniciativa.categoriasImpacto.length > 0) ||
          iniciativa.categoriaTema) && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Temáticas e impacto</h2>
            <div className="flex flex-wrap gap-2">
              {iniciativa.categoriaTema && CATEGORIAS_TEMA[iniciativa.categoriaTema] && (
                <span className="px-3 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-sm text-sm font-sans font-medium">
                  {CATEGORIAS_TEMA[iniciativa.categoriaTema].emoji} {CATEGORIAS_TEMA[iniciativa.categoriaTema].label}
                </span>
              )}
              {(iniciativa.tematicas || []).map((tematica, index) => (
                <span
                  key={`t-${index}`}
                  className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-sm text-sm font-sans"
                >
                  {tematica.replace(/_/g, ' ')}
                </span>
              ))}
              {(iniciativa.categoriasImpacto || []).map((cat, index) => (
                <span
                  key={`c-${index}`}
                  className="px-3 py-1 bg-slate-50 text-slate-700 border border-slate-200 rounded-sm text-sm font-sans"
                >
                  {cat.replace(/_/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Resumen del agente */}
        {iniciativa.resumenAgente && (
          <div className="bg-amber-50 border border-amber-200 rounded-sm p-6">
            <div className="flex items-start gap-3 mb-3">
              <span className="text-2xl">🤖</span>
              <h2 className="font-serif text-xl text-gray-900">Resumen del Agente</h2>
            </div>
            <p className="font-sans text-gray-700 leading-relaxed whitespace-pre-line">
              {iniciativa.resumenAgente}
            </p>
          </div>
        )}

        {/* Timeline de eventos */}
        {iniciativa.eventos && iniciativa.eventos.length > 0 ? (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-6">Cronología legislativa</h2>
            <div className="space-y-4">
              {iniciativa.eventos.map((evento, index) => (
                <div key={index} className="grid gap-1 border-b border-gray-200 pb-4 last:border-0 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-4">
                  <div className="flex-shrink-0 w-24 font-mono text-sm text-gray-500">
                    {evento.fecha && Number.isFinite(Date.parse(evento.fecha)) ? formatFecha(evento.fecha) : 'Sin fecha registrada'}
                  </div>
                  <div className="flex-1">
                    <div className="font-sans text-sm font-semibold text-gray-900 mb-1 capitalize">
                      {(evento.tipo || 'evento').replaceAll('_', ' ')}
                    </div>
                    <p className="font-sans text-sm text-gray-700">{evento.descripcion}</p>
                    {evento.resultado && (
                      <p className="font-sans text-sm text-gray-600 mt-1 italic">{evento.resultado}</p>
                    )}
                    {hrefDeFuente(evento.fuente) ? (
                      <a href={hrefDeFuente(evento.fuente)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-blue-800 underline underline-offset-4">
                        Fuente de este trámite
                      </a>
                    ) : typeof evento.fuente === 'string' && evento.fuente.trim() && (
                      <p className="mt-2 break-words text-sm text-gray-600">Fuente: {evento.fuente}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <section className="border-y border-slate-200 bg-white p-6">
            <h2 className="mb-2 font-serif text-2xl text-gray-900">Cronología legislativa</h2>
            <p className="text-sm text-gray-600">La ficha no registra fechas y fuentes individuales de otros trámites.</p>
          </section>
        )}

        {/* Fuentes */}
        {iniciativa.fuentes && iniciativa.fuentes.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Fuentes</h2>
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

        {/* Enlaces oficiales */}
        {(gacetaHref || pdfOficial || pdfRespaldo) && (
          <div className="bg-white border border-gray-200 rounded-sm p-6">
            <h2 className="font-serif text-2xl text-gray-900 mb-4">Documentos y Enlaces Oficiales</h2>
            <div className="flex flex-wrap gap-3">
              {gacetaHref && (
                <a
                  href={gacetaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 transition-colors text-sm font-medium"
                >
                  <ExternalLink size={15} />
                  Ver en Gaceta Parlamentaria / SIL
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
                  PDF oficial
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
                  Copia de respaldo (PDF)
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
          locale="es"
        />

        <CitaYCorreccion
          titulo={iniciativa.titulo}
          ruta={`/legislacion/${iniciativa.id}`}
          folio={iniciativa.folio}
          fechaReferencia={iniciativa.fecha}
          tipoRegistro="iniciativa"
          locale="es"
        />
      </section>
    </div>
  );
}
