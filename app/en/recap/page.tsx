'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, TrendingUp, Quote, ExternalLink, Loader2, Rss, BarChart3, History } from 'lucide-react';
import { fetchOverlayEn, aplicarOverlayDoc } from '@/lib/i18n/client';
import CitaYCorreccion from '@/components/CitaYCorreccion';

interface RecapData {
  id: string;
  mes: number;
  anio: number;
  mesLabel: string;
  titulo: string;
  subtitulo: string;
  contenido: string;
  datosClave: string[];
  veredicto: string;
  statsSnapshot: {
    totalAnuncios: number;
    operando: number;
    enDesarrollo: number;
    prometido: number;
    incumplido: number;
    abandonado: number;
    concluido?: number;
    totalIniciativas?: number;
    iniciativasActivas?: number;
    totalCasos?: number;
  } | null;
  fuentesConsultadas: { url: string; titulo: string }[];
  createdAt: string;
}

const MESES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function mesLabelEn(recap: RecapData): string {
  return MESES_EN[(recap.mes || 0) - 1] || recap.mesLabel;
}

function claveEdicion(r: Pick<RecapData, 'anio' | 'mes'>): string {
  return `${r.anio}-${String(r.mes).padStart(2, '0')}`;
}

export default function RecapPageEn() {
  const [recaps, setRecaps] = useState<RecapData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecap, setSelectedRecap] = useState<RecapData | null>(null);

  useEffect(() => {
    async function fetchRecaps() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/recap'),
          fetchOverlayEn('recaps'),
        ]);
        if (!response.ok) throw new Error('Error ' + response.status);
        const data = await response.json();
        if (data.recaps) {
          const traducidos = (data.recaps as RecapData[]).map((recap) =>
            aplicarOverlayDoc(recap, overlay, recap.id)
          );
          setRecaps(traducidos);
          if (traducidos.length > 0) {
            const edParam =
              typeof window !== 'undefined'
                ? new URLSearchParams(window.location.search).get('edicion')
                : null;
            const match = edParam ? traducidos.find((r) => claveEdicion(r) === edParam || r.id === edParam) : null;
            setSelectedRecap(match || traducidos[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching recaps:', err);
        setError('The monthly recaps could not be loaded.');
      } finally {
        setLoading(false);
      }
    }
    fetchRecaps();
  }, []);

  const seleccionar = (recap: RecapData) => {
    setSelectedRecap(recap);
    if (typeof window !== 'undefined') {
      const url = `${window.location.pathname}?edicion=${encodeURIComponent(claveEdicion(recap))}`;
      window.history.replaceState(null, '', url);
    }
  };

  const calcularCumplimiento = (stats: NonNullable<RecapData['statsSnapshot']>) => {
    if (!stats || !stats.totalAnuncios) return 0;
    return Math.round(((stats.operando + (stats.concluido || 0)) / stats.totalAnuncios) * 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-500 font-sans-tech text-sm">Loading monthly recaps...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center py-20">
        <p className="text-red-500 font-sans-tech mb-2">{error}</p>
        <button onClick={() => window.location.reload()} className="text-sm text-blue-500 hover:underline font-sans-tech">
          Retry
        </button>
      </div>
    );
  }

  const edicionPath = selectedRecap ? `/en/recap?edicion=${claveEdicion(selectedRecap)}` : '/en/recap';

  return (
    <div className="min-h-screen bg-white">
      <main className="max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200/50 rounded-full mb-4">
              <Calendar size={14} className="text-amber-600" />
              <span className="text-xs font-sans-tech text-amber-700 font-medium">Monthly Recap</span>
            </div>
            <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-light text-gray-900 mb-3">
              Monthly <span className="italic text-blue-500">Summary</span>
            </h1>
            <p className="text-gray-600 font-sans-tech text-sm sm:text-base max-w-2xl">
              Monthly executive briefing on executive, legislative, and judicial developments in AI across Mexico.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-sans-tech">
            <Link href="/en/informe-2026" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:border-blue-400">
              <BarChart3 size={13} /> 2026 Report
            </Link>
            <Link href="/en/historial" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:border-blue-400">
              <History size={13} /> History
            </Link>
            <a href="/rss.xml?coleccion=recaps" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-700 hover:border-amber-400">
              <Rss size={13} /> RSS Recaps
            </a>
          </div>
        </div>

        {recaps.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-gray-200">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-sans-tech text-lg text-gray-700 mb-2">No recaps available</h3>
            <p className="text-gray-500 font-sans-tech text-sm max-w-md mx-auto">
              The next monthly recap is published on the 1st of each month.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <h3 className="font-sans-tech text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Editions ({recaps.length})
              </h3>
              <div className="space-y-2">
                {recaps.map((recap) => (
                  <button
                    key={recap.id}
                    type="button"
                    onClick={() => seleccionar(recap)}
                    className={
                      'w-full text-left px-4 py-3 rounded-xl transition-all font-sans-tech ' +
                      (selectedRecap?.id === recap.id
                        ? 'bg-blue-50 border border-blue-200 text-blue-900'
                        : 'bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100')
                    }
                  >
                    <div className="font-medium text-sm capitalize">
                      {mesLabelEn(recap)} {recap.anio}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{recap.titulo}</div>
                  </button>
                ))}
              </div>
            </div>

            {selectedRecap && (
              <div className="lg:col-span-3">
                <div className="mb-8">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-sans-tech font-medium capitalize">
                      {mesLabelEn(selectedRecap)} {selectedRecap.anio}
                    </span>
                    <span className="text-xs font-mono text-gray-400">Edition {claveEdicion(selectedRecap)}</span>
                    {selectedRecap.createdAt && (
                      <span className="text-xs text-gray-400 font-mono">
                        · {new Date(selectedRecap.createdAt).toLocaleDateString('en-US')}
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-light text-gray-900 mb-2">
                    {selectedRecap.titulo}
                  </h2>
                  <p className="text-gray-600 font-sans-tech text-base">{selectedRecap.subtitulo}</p>
                </div>

                {selectedRecap.statsSnapshot ? (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                      <div className="font-serif-display text-2xl text-gray-900">
                        {selectedRecap.statsSnapshot.totalAnuncios}
                      </div>
                      <div className="text-[10px] font-sans-tech text-gray-500 uppercase tracking-wider">Announcements</div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                      <div className="font-serif-display text-2xl text-emerald-600">
                        {selectedRecap.statsSnapshot.operando}
                      </div>
                      <div className="text-[10px] font-sans-tech text-emerald-600 uppercase tracking-wider">Operating</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                      <div className="font-serif-display text-2xl text-blue-600">
                        {calcularCumplimiento(selectedRecap.statsSnapshot)}%
                      </div>
                      <div className="text-[10px] font-sans-tech text-blue-600 uppercase tracking-wider">Fulfilled</div>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                      <div className="font-serif-display text-2xl text-amber-600">
                        {selectedRecap.statsSnapshot.totalIniciativas ?? '—'}
                      </div>
                      <div className="text-[10px] font-sans-tech text-amber-600 uppercase tracking-wider">Bills</div>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
                      <div className="font-serif-display text-2xl text-purple-700">
                        {selectedRecap.statsSnapshot.totalCasos ?? '—'}
                      </div>
                      <div className="text-[10px] font-sans-tech text-purple-600 uppercase tracking-wider">AI Cases</div>
                    </div>
                  </div>
                ) : (
                  <div className="mb-8 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 font-sans-tech">
                    This edition did not record a numeric cutoff snapshot. View live figures in the{' '}
                    <Link href="/en/informe-2026" className="text-blue-700 underline font-medium">
                      2026 Report
                    </Link>.
                  </div>
                )}

                {selectedRecap.datosClave && selectedRecap.datosClave.length > 0 && (
                  <div className="bg-gray-900 rounded-2xl p-6 mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp size={16} className="text-blue-400" />
                      <h3 className="font-sans-tech text-sm font-semibold text-white">Key Data</h3>
                    </div>
                    <div className="space-y-3">
                      {selectedRecap.datosClave.map((dato, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <span className="text-blue-400 font-mono text-sm mt-0.5">→</span>
                          <span className="text-gray-300 font-sans-tech text-sm">{dato}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <article className="prose prose-gray max-w-none mb-8">
                  <div className="font-sans-tech text-gray-700 text-base leading-relaxed whitespace-pre-line">
                    {selectedRecap.contenido}
                  </div>
                </article>

                {selectedRecap.veredicto && (
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
                    <div className="flex items-start gap-3">
                      <Quote size={20} className="text-blue-500 flex-shrink-0 mt-1" />
                      <div>
                        <h3 className="font-sans-tech text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
                          Monthly Verdict
                        </h3>
                        <p className="font-serif-display text-lg sm:text-xl text-blue-900 italic">
                          “{selectedRecap.veredicto}”
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedRecap.fuentesConsultadas && selectedRecap.fuentesConsultadas.length > 0 && (
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-sans-tech text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                      Sources Consulted
                    </h3>
                    <div className="space-y-2">
                      {selectedRecap.fuentesConsultadas
                        .filter((f) => typeof f.url === 'string' && /^https?:\/\//i.test(f.url))
                        .map((fuente, i) => (
                          <a
                            key={i}
                            href={fuente.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors font-sans-tech"
                          >
                            <ExternalLink size={12} className="flex-shrink-0" />
                            <span className="line-clamp-1">{fuente.titulo || fuente.url}</span>
                          </a>
                        ))}
                    </div>
                  </div>
                )}

                <CitaYCorreccion
                  titulo={`Monthly recap ${mesLabelEn(selectedRecap)} ${selectedRecap.anio}: ${selectedRecap.titulo}`}
                  ruta={edicionPath}
                  fechaReferencia={selectedRecap.createdAt || `${claveEdicion(selectedRecap)}-01`}
                  tipoRegistro="recap"
                  locale="en"
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
