'use client';

// Twin en inglés de app/page.tsx (home ES) — misma estructura de secciones:
// hero, metodología DAG, legislación enriquecida, casos de IA y
// registro editorial de anuncios. Los datos se piden a las mismas
// rutas /api/* (en español) y se traducen en cliente con fetchOverlayEn +
// aplicarOverlay antes de renderizarse. El metadata (title/description/OG)
// vive en ./layout.tsx porque este archivo es 'use client'.

import { useState, useMemo, useEffect } from 'react';
import HeroSectionGlassEn from '@/components/HeroSectionGlassEn';
import Novedades, { type RegistroPortada } from '@/app/(portada)/Novedades';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STATUS_ANUNCIO } from '@/lib/estados';
import { fetchOverlayEn, aplicarOverlay } from '@/lib/i18n/client';

import RegistroAnuncios, { type AnuncioRegistro } from '@/components/RegistroAnuncios';

export default function HomeEn() {
  const [legStats, setLegStats] = useState({ total: 0, activas: 0, aprobadas: 0, verificadas: 0 });
  const [iniciativasPortada, setIniciativasPortada] = useState<RegistroPortada[]>([]);
  const [anuncios, setAnuncios] = useState<AnuncioRegistro[]>([]);
  const [loadingAnuncios, setLoadingAnuncios] = useState(true);
  const [errorAnuncios, setErrorAnuncios] = useState<string | null>(null);
  const [loadingLegStats, setLoadingLegStats] = useState(true);
  const [casosStats, setCasosStats] = useState({ total: 0, conCriterio: 0 });
  const [loadingCasos, setLoadingCasos] = useState(true);
  const [casosDestacados, setCasosDestacados] = useState<Array<{
    id: string;
    nombre: string;
    temaIA: string;
    resumen: string;
    estado?: string;
    criterio?: { tiene?: boolean; rubro?: string };
    criterios?: Array<{ tiene?: boolean }>;
  }>>([]);

  // Cargar anuncios/promesas de IA (ES) + overlay de traducción EN
  useEffect(() => {
    async function fetchAnuncios() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/anuncios'),
          fetchOverlayEn('anuncios'),
        ]);
        if (!response.ok) {
          throw new Error(`Error ${response.status}`);
        }
        const data = await response.json();
        if (data.anuncios) {
          setAnuncios(aplicarOverlay(data.anuncios, overlay));
        }
      } catch (error) {
        console.error('Error fetching anuncios:', error);
        setErrorAnuncios('Could not load promises');
      } finally {
        setLoadingAnuncios(false);
      }
    }
    fetchAnuncios();
  }, []);

  // Cargar estadísticas de legislación (ES) + overlay de traducción EN
  useEffect(() => {
    async function fetchLegislacion() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/iniciativas'),
          fetchOverlayEn('iniciativas'),
        ]);
        const data = await response.json();
        if (data.success) {
          const iniciativas = data.data;

          // Calcular estadísticas
          const normalizeStatus = (status: string) => {
            const s = (status || '').toLowerCase();
            if (s.includes('aprobad') || s.includes('publicad')) return 'aprobada';
            if (s.includes('desechad') || s.includes('archivad')) return 'desechada';
            return 'activa';
          };

          setLegStats({
            total: iniciativas.length,
            activas: iniciativas.filter((i: { status?: string }) => normalizeStatus(i.status || '') === 'activa').length,
            aprobadas: iniciativas.filter((i: { status?: string }) => normalizeStatus(i.status || '') === 'aprobada').length,
            verificadas: iniciativas.filter((i: { estadoVerificacion?: string }) => i.estadoVerificacion === 'verificado').length,
          });

          setIniciativasPortada(aplicarOverlay(iniciativas, overlay));
        }
      } catch (error) {
        console.error('Error fetching legislacion:', error);
      } finally {
        setLoadingLegStats(false);
      }
    }
    fetchLegislacion();
  }, []);

  // Cargar estadísticas de casos judiciales (ES) + overlay de traducción EN
  useEffect(() => {
    async function fetchCasos() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/casos-ia'),
          fetchOverlayEn('casos'),
        ]);
        const data = await response.json();
        if (data.casos) {
          const casos = data.casos;
          setCasosStats({
            total: casos.length,
            conCriterio: casos.filter((c: { criterio?: { tiene?: boolean }, criterios?: Array<{ tiene?: boolean }> }) =>
              c.criterio?.tiene || (c.criterios && c.criterios.length > 0)
            ).length,
          });
          // Guardar todos los casos (traducidos) para mostrar en home
          setCasosDestacados(aplicarOverlay(casos, overlay));
        }
      } catch (error) {
        console.error('Error fetching casos:', error);
      } finally {
        setLoadingCasos(false);
      }
    }
    fetchCasos();
  }, []);

  // Calcular estadísticas
  // Integridad (OIA-001): el total DEBE ser la suma de los estados mostrados.
  // 'concluido' (eventos que ya ocurrieron) cuenta como estado de primera clase;
  // cualquier estado fuera del catálogo cae en 'sinClasificar' y se muestra, no se oculta.
  const stats = useMemo(() => {
    const conocidos: string[] = [...STATUS_ANUNCIO];
    return {
      total: anuncios.length,
      operando: anuncios.filter(a => a.status === 'operando').length,
      enDesarrollo: anuncios.filter(a => a.status === 'en_desarrollo').length,
      incumplido: anuncios.filter(a => a.status === 'incumplido').length,
      prometido: anuncios.filter(a => a.status === 'prometido').length,
      concluido: anuncios.filter(a => a.status === 'concluido').length,
      abandonado: anuncios.filter(a => a.status === 'abandonado').length,
      sinClasificar: anuncios.filter(a => !conocidos.includes(a.status ?? '')).length,
    };
  }, [anuncios]);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <HeroSectionGlassEn stats={stats} legStats={legStats} casosStats={casosStats} loading={loadingAnuncios} loadingLeg={loadingLegStats} loadingCasos={loadingCasos} />

      <Novedades iniciativas={iniciativasPortada} anuncios={anuncios} casos={casosDestacados} loading={loadingAnuncios || loadingLegStats || loadingCasos} locale="en" />

      {/* Sección: Casos de IA */}
      <section className="bg-gray-50 border-t border-gray-200/50 py-12 sm:py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 border border-purple-200/50 rounded-full mb-4">
                <svg className="w-3.5 h-3.5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="text-xs font-sans-tech text-purple-600 font-medium">Judicial Precedents</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl font-light text-gray-900 mb-3">
                AI <span className="italic text-purple-500">Cases</span>
              </h2>
              <p className="text-gray-600 font-sans-tech text-sm sm:text-base max-w-xl">
                Judgments and rulings where AI is the subject of the litigation or a tool in the judicial process.
              </p>
            </div>

            {/* Stats badge */}
            <div className="flex items-center gap-4">
              <div className="text-center px-4 py-2 bg-purple-100 rounded-xl">
                <div className="font-serif-display text-2xl text-purple-700">{casosStats.total}</div>
                <div className="text-[11px] font-sans-tech text-purple-600 uppercase tracking-wider">Cases</div>
              </div>
              <div className="text-center px-4 py-2 bg-purple-50 rounded-xl">
                <div className="font-serif-display text-2xl text-purple-600">{casosStats.conCriterio}</div>
                <div className="text-[11px] font-sans-tech text-purple-500 uppercase tracking-wider">Legal Standard</div>
              </div>
            </div>
          </div>

          {/* Casos reales */}
          {loadingCasos ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-100 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {casosDestacados.map((caso) => {
                const tieneCriterio = caso.criterio?.tiene || (caso.criterios && caso.criterios.length > 0);
                const resuelto = caso.estado === 'resuelto';
                const casoBadge = tieneCriterio
                  ? { t: '📜 Legal Standard', c: 'bg-purple-100 text-purple-700' }
                  : resuelto
                  ? { t: '✅ Resolved', c: 'bg-green-100 text-green-700' }
                  : { t: '📋 In progress', c: 'bg-gray-100 text-gray-600' };
                return (
                  <Link
                    key={caso.id}
                    href={`/en/casos-ia/${caso.id}`}
                    className="bg-white border border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`px-2 py-0.5 text-[11px] font-sans-tech font-medium rounded-full ${casoBadge.c}`}>
                        {casoBadge.t}
                      </span>
                    </div>
                    <h3 className="font-sans-tech font-medium text-gray-900 text-sm mb-2 group-hover:text-purple-700 transition-colors line-clamp-1">
                      {caso.nombre}
                    </h3>
                    <p className="text-xs text-gray-500 font-sans-tech line-clamp-2">
                      {caso.resumen}
                    </p>
                    <div className="mt-3 flex items-center gap-1 text-xs text-purple-500 font-sans-tech font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      View full case
                      <ArrowRight size={12} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/en/casos-ia"
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white font-sans-tech text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              View all cases
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <RegistroAnuncios anuncios={anuncios} stats={stats} loading={loadingAnuncios} error={errorAnuncios} locale="en" />
    </div>
  );
}
