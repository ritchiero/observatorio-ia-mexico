'use client';

import Link from 'next/link';
import { X, Scale, ExternalLink, Download, Landmark } from 'lucide-react';
import type { IniciativaLegislativa } from '@/types';
import { ZONA_FECHAS } from '@/lib/utils';
import { etiquetaCamara, entidadDe } from '@/lib/camaras';
import { ordenamientoAfectado, comisionDe, diasSinMovimiento } from '@/lib/legislacion-meta';

interface Props {
  iniciativas: IniciativaLegislativa[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
  locale?: 'es' | 'en';
}

function fmtFecha(fecha: unknown, locale: 'es' | 'en'): string {
  if (!fecha) return 'N/A';
  const obj = fecha as { toDate?: () => Date };
  const d = typeof obj?.toDate === 'function' ? obj.toDate() : new Date(String(fecha));
  if (!Number.isFinite(d.getTime())) return 'N/A';
  return d.toLocaleDateString(locale === 'en' ? 'en-US' : 'es-MX', {
    timeZone: ZONA_FECHAS,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ComparadorIniciativas({
  iniciativas,
  onRemove,
  onClear,
  onClose,
  locale = 'es',
}: Props) {
  const en = locale === 'en';
  if (iniciativas.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={en ? 'Compare legislative bills' : 'Comparador de iniciativas'}
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-gray-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="font-serif-display text-lg sm:text-xl font-medium text-gray-900">
                {en ? `Bill comparator (${iniciativas.length})` : `Comparador de iniciativas (${iniciativas.length})`}
              </h2>
              <p className="text-xs text-gray-500 font-sans-tech">
                {en
                  ? 'Side-by-side view of scope, affected statute, committee, status, and primary sources'
                  : 'Vista paralela de alcance, ordenamiento afectado, comisión, rezago y fuentes oficiales'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-sans-tech text-gray-500 hover:text-gray-900 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white"
            >
              {en ? 'Clear all' : 'Limpiar'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={en ? 'Close comparator' : 'Cerrar comparador'}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-auto flex-1 p-4 sm:p-5">
          <table className="w-full border-collapse text-xs font-sans-tech">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left p-3 w-36 bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold sticky left-0 z-10">
                  {en ? 'Attribute' : 'Dimensión'}
                </th>
                {iniciativas.map((i) => (
                  <th key={i.id} className="text-left p-3 min-w-[230px] align-top bg-white border-l border-gray-100">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="font-mono text-[11px] text-blue-700">
                        {i.folio || (typeof i.numero === 'number' ? `#${i.numero}` : i.id.slice(0, 12))}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemove(i.id)}
                        aria-label={en ? `Remove ${i.titulo}` : `Quitar ${i.titulo}`}
                        className="text-gray-400 hover:text-red-600 p-0.5"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <Link
                      href={`${en ? '/en' : ''}/legislacion/${i.id}`}
                      className="text-sm font-semibold text-gray-900 hover:text-blue-700 leading-snug block"
                    >
                      {i.titulo}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Affected statute' : 'Ordenamiento afectado'}
                </td>
                {iniciativas.map((i) => {
                  const ord = ordenamientoAfectado(i);
                  return (
                    <td key={i.id} className="p-3 border-l border-gray-100 text-gray-900 font-medium">
                      {en ? ord.labelEn : ord.labelEs}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Sponsor & party' : 'Proponente y partido'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100 text-gray-800">
                    <div>{i.proponente || '—'}</div>
                    {i.partido && <div className="text-gray-500 mt-0.5">{i.partido}</div>}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Chamber / Jurisdiction' : 'Cámara y entidad'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100 text-gray-800">
                    <div>{etiquetaCamara(i.camara)}</div>
                    <div className="text-gray-500 mt-0.5">
                      {entidadDe(i)} · {i.legislatura || '—'}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Committee' : 'Comisión de turno'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100 text-gray-800">
                    {comisionDe(i) || (en ? 'Not recorded' : 'No documentada')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Status & momentum' : 'Estado y rezago'}
                </td>
                {iniciativas.map((i) => {
                  const rez = diasSinMovimiento(i);
                  return (
                    <td key={i.id} className="p-3 border-l border-gray-100">
                      <div className="font-semibold text-gray-900 capitalize">
                        {(i.status || i.estatus || '—').replace(/_/g, ' ')}
                      </div>
                      <div className={`mt-1 text-[11px] ${rez.estancada ? 'text-amber-700' : 'text-gray-500'}`}>
                        {en ? rez.etiquetaEn : rez.etiquetaEs}
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Introduced' : 'Fecha presentación'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100 font-mono text-gray-700">
                    {fmtFecha(i.fecha, locale)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Summary / proposal' : 'Síntesis / objeto'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100 text-gray-700 leading-relaxed">
                    {(i.resumen || i.descripcion || (en ? 'No summary available.' : 'Sin descripción registrada.')).slice(0, 320)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-semibold text-gray-600 bg-gray-50 sticky left-0">
                  {en ? 'Files & PDFs' : 'Expediente y PDFs'}
                </td>
                {iniciativas.map((i) => (
                  <td key={i.id} className="p-3 border-l border-gray-100">
                    <div className="flex flex-col gap-1.5">
                      <Link
                        href={`${en ? '/en' : ''}/legislacion/${i.id}`}
                        className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline"
                      >
                        <Landmark size={12} />
                        {en ? 'Open full file' : 'Abrir expediente'}
                      </Link>
                      {i.articuloSlug && (
                        <Link
                          href={`${en ? '/en' : ''}/hemeroteca/${i.articuloSlug}`}
                          className="inline-flex items-center gap-1 text-cyan-700 hover:underline"
                        >
                          {en ? 'Archive analysis →' : 'Análisis en Hemeroteca →'}
                        </Link>
                      )}
                      {(i.urlPDF || i.urlPDFBackup) && (
                        <a
                          href={i.urlPDF || i.urlPDFBackup}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-gray-700 hover:text-blue-700 hover:underline"
                        >
                          <Download size={12} />
                          PDF
                        </a>
                      )}
                      {i.urlGaceta && /^https?:\/\//i.test(i.urlGaceta) && (
                        <a
                          href={i.urlGaceta}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-gray-600 hover:text-blue-700 hover:underline"
                        >
                          <ExternalLink size={12} />
                          {en ? 'Official Gazette' : 'Gaceta oficial'}
                        </a>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
