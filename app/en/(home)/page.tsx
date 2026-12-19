'use client';

import { useState, useMemo, useEffect } from 'react';
import HeroSectionGlassEn from '@/components/HeroSectionGlassEn';
import Novedades, { type RegistroPortada } from '@/app/(portada)/Novedades';
import Link from 'next/link';
import { ArrowRight, Landmark, Scale, BookOpen, ScrollText } from 'lucide-react';
import PrecedentCards, { type PrecedentCardRecord } from '@/components/PrecedentCards';
import { STATUS_ANUNCIO } from '@/lib/estados';
import { fetchOverlayEn, aplicarOverlay, type OverlayEn } from '@/lib/i18n/client';
import { conteoLegislativo, normalizarEstatusLegislativo, ordenamientoAfectado } from '@/lib/legislacion-meta';
import { etiquetaCamara } from '@/lib/camaras';
import { criteriosDelCaso, getTipoCriterio, type CasoIA } from '@/types/casos-ia';
import { ZONA_FECHAS } from '@/lib/utils';

import RegistroAnuncios, { type AnuncioRegistro } from '@/components/RegistroAnuncios';

interface IniciativaPortada extends RegistroPortada {
  folio?: string;
  proponente?: string;
  partido?: string;
  legislatura?: string;
  tipo?: string;
  articuloSlug?: string;
  estadoVerificacion?: string;
}

function mergeCasosEn(casos: CasoIA[], overlay: OverlayEn): CasoIA[] {
  return casos.map((c) => {
    const t = overlay[c.id] as Record<string, unknown> | undefined;
    if (!t) return c;
    return {
      ...c,
      nombre: typeof t.nombre === 'string' ? t.nombre : c.nombre,
      resumen: typeof t.resumen === 'string' ? t.resumen : c.resumen,
      elementoIA: typeof t.elementoIA === 'string' ? t.elementoIA : c.elementoIA,
    };
  });
}

export default function HomeEn() {
  const [legStats, setLegStats] = useState({ total: 0, activas: 0, aprobadas: 0, desechadas: 0, verificadas: 0 });
  const [iniciativasPortada, setIniciativasPortada] = useState<IniciativaPortada[]>([]);
  const [anuncios, setAnuncios] = useState<AnuncioRegistro[]>([]);
  const [loadingAnuncios, setLoadingAnuncios] = useState(true);
  const [errorAnuncios, setErrorAnuncios] = useState<string | null>(null);
  const [loadingLegStats, setLoadingLegStats] = useState(true);
  const [casosStats, setCasosStats] = useState({ total: 0, conCriterio: 0 });
  const [loadingCasos, setLoadingCasos] = useState(true);
  const [casosDestacados, setCasosDestacados] = useState<PrecedentCardRecord[]>([]);

  useEffect(() => {
    async function fetchAnuncios() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/anuncios'),
          fetchOverlayEn('anuncios'),
        ]);
        if (!response.ok) throw new Error(`Error ${response.status}`);
        const data = await response.json();
        if (data.anuncios) setAnuncios(aplicarOverlay(data.anuncios, overlay));
      } catch (error) {
        console.error('Error fetching anuncios:', error);
        setErrorAnuncios('Could not load promises');
      } finally {
        setLoadingAnuncios(false);
      }
    }
    fetchAnuncios();
  }, []);

  useEffect(() => {
    async function fetchLegislacion() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/iniciativas'),
          fetchOverlayEn('iniciativas'),
        ]);
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const iniciativas = data.data as IniciativaPortada[];
          const c = conteoLegislativo(iniciativas);
          setLegStats({
            total: c.total,
            activas: c.activas,
            aprobadas: c.aprobadas,
            desechadas: c.desechadas,
            verificadas: iniciativas.filter((i) => i.estadoVerificacion === 'verificado').length,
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

  useEffect(() => {
    async function fetchCasos() {
      try {
        const [response, overlay] = await Promise.all([
          fetch('/api/casos-ia'),
          fetchOverlayEn('casos'),
        ]);
        const data = await response.json();
        if (data.casos) {
          const casos = mergeCasosEn(data.casos as CasoIA[], overlay);
          setCasosStats({
            total: casos.length,
            conCriterio: casos.filter((c) => criteriosDelCaso(c).length > 0).length,
          });
          setCasosDestacados(casos as unknown as PrecedentCardRecord[]);
        }
      } catch (error) {
        console.error('Error fetching casos:', error);
      } finally {
        setLoadingCasos(false);
      }
    }
    fetchCasos();
  }, []);

  const stats = useMemo(() => {
    const conocidos: string[] = [...STATUS_ANUNCIO];
    return {
      total: anuncios.length,
      operando: anuncios.filter((a) => a.status === 'operando').length,
      enDesarrollo: anuncios.filter((a) => a.status === 'en_desarrollo').length,
      incumplido: anuncios.filter((a) => a.status === 'incumplido').length,
      prometido: anuncios.filter((a) => a.status === 'prometido').length,
      concluido: anuncios.filter((a) => a.status === 'concluido').length,
      abandonado: anuncios.filter((a) => a.status === 'abandonado').length,
      sinClasificar: anuncios.filter((a) => !conocidos.includes(a.status ?? '')).length,
    };
  }, [anuncios]);

  const iniciativasDestacadas = useMemo(() => {
    return [...iniciativasPortada]
      .filter((i) => {
        const b = normalizarEstatusLegislativo(i.status || i.estatus);
        return b === 'activa' || b === 'aprobada';
      })
      .sort((a, b) => Date.parse(b.fecha || '') - Date.parse(a.fecha || ''))
      .slice(0, 6);
  }, [iniciativasPortada]);

  const casosPortada = useMemo(() => {
    const score = (c: PrecedentCardRecord) => {
      const crits = criteriosDelCaso(c as unknown as CasoIA);
      if (crits.some((x) => getTipoCriterio(x.tipo).vinculante === 'obligatoria')) return 4;
      if (crits.length > 0) return 3;
      if (c.estado === 'resuelto') return 2;
      return 1;
    };
    return [...casosDestacados].sort((a, b) => score(b) - score(a)).slice(0, 6);
  }, [casosDestacados]);

  const fmtFecha = (iso?: string) => {
    if (!iso || !Number.isFinite(Date.parse(iso))) return 'No date';
    return new Date(iso).toLocaleDateString('en-US', {
      timeZone: ZONA_FECHAS,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <HeroSectionGlassEn
        stats={stats}
        legStats={legStats}
        casosStats={casosStats}
        loading={loadingAnuncios}
        loadingLeg={loadingLegStats}
        loadingCasos={loadingCasos}
      />

      <Novedades
        iniciativas={iniciativasPortada}
        anuncios={anuncios}
        casos={casosDestacados}
        loading={loadingAnuncios || loadingLegStats || loadingCasos}
        locale="en"
      />

      {/* Legislative Pillar on Home */}
      <section id="legislacion" className="scroll-mt-24 bg-white border-t border-gray-200/60 py-12 sm:py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200/60 rounded-full mb-4">
                <Landmark className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-sans-tech text-blue-700 font-medium">Legislative Branch</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl font-light text-gray-900 mb-3">
                AI <span className="italic text-blue-600">Legislation</span>
              </h2>
              <p className="text-gray-600 font-sans-tech text-sm sm:text-base max-w-xl">
                Deterministic tracking across Mexico’s federal Congress and state legislatures: which statutes bills target and where they stand.
              </p>
              <Link href="/en/legislacion/perfiles" className="mt-3 inline-block text-sm font-semibold text-blue-700 underline-offset-4 hover:underline focus-visible:underline">
                Explore regulatory profiles →
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="text-center px-3.5 py-2 bg-blue-100/80 rounded-xl">
                <div className="font-serif-display text-2xl text-blue-800">{loadingLegStats ? '—' : legStats.total}</div>
                <div className="text-[10px] font-sans-tech text-blue-700 uppercase tracking-wider">Total</div>
              </div>
              <div className="text-center px-3.5 py-2 bg-sky-50 rounded-xl border border-sky-100">
                <div className="font-serif-display text-2xl text-sky-700">{loadingLegStats ? '—' : legStats.activas}</div>
                <div className="text-[10px] font-sans-tech text-sky-600 uppercase tracking-wider">Active</div>
              </div>
              <div className="text-center px-3.5 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="font-serif-display text-2xl text-emerald-700">{loadingLegStats ? '—' : legStats.aprobadas}</div>
                <div className="text-[10px] font-sans-tech text-emerald-600 uppercase tracking-wider">Passed</div>
              </div>
            </div>
          </div>

          <div className="mb-8 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ScrollText size={18} />
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                  Priority Dossier · Mexican Senate
                </p>
                <h3 className="font-serif-display text-xl text-gray-900 mt-0.5">
                  General Artificial Intelligence Law Tracker
                </h3>
                <p className="text-xs text-gray-700 font-sans-tech mt-1 max-w-2xl">
                  Compare the Art. 73 constitutional bill (Feb 2026), the LGIA v1 working draft (223 arts.), and the Senate Gazette 165643 filing (Dec 10, 2026).
                </p>
              </div>
            </div>
            <Link
              href="/en/proceso-legislativo"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-xs font-sans-tech font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap self-start sm:self-center"
            >
              View LGIA comparison
              <ArrowRight size={14} />
            </Link>
          </div>

          {loadingLegStats ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {[1, 2, 3].map((k) => (
                <div key={k} className="h-40 rounded-xl border border-gray-200 bg-gray-50 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {iniciativasDestacadas.map((ini) => {
                const ord = ordenamientoAfectado(ini);
                return (
                  <article
                    key={ini.id}
                    className="rounded-xl border border-gray-200 bg-white p-5 hover:border-blue-300 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500 mb-2">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-medium">
                          {ord.labelEn}
                        </span>
                        <span className="font-mono">{fmtFecha(ini.fecha)}</span>
                      </div>
                      <h3 className="font-serif-display text-base font-medium text-gray-900 leading-snug line-clamp-3">
                        <Link href={`/en/legislacion/${ini.id}`} className="hover:text-blue-700">
                          {ini.titulo}
                        </Link>
                      </h3>
                      <p className="text-xs text-gray-500 mt-2 font-sans-tech truncate">
                        {etiquetaCamara(ini.camara || '')}
                        {ini.proponente ? ` · ${ini.proponente}` : ''}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-sans-tech">
                      <Link href={`/en/legislacion/${ini.id}`} className="text-blue-700 font-medium hover:underline">
                        View file →
                      </Link>
                      {ini.articuloSlug && (
                        <Link
                          href={`/en/hemeroteca/${ini.articuloSlug}`}
                          className="inline-flex items-center gap-1 text-cyan-700 hover:underline"
                        >
                          <BookOpen size={12} />
                          Archive
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/en/legislacion"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-sans-tech text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Landmark size={16} />
              Explore &amp; compare all {legStats.total || ''} bills
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/en/hemeroteca"
              className="inline-flex items-center gap-2 px-5 py-3 border border-gray-300 text-gray-700 font-sans-tech text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              <BookOpen size={16} />
              Search Archive
            </Link>
          </div>
        </div>
      </section>

      {/* AI Cases (curated top 6) */}
      <section id="precedentes" className="scroll-mt-24 bg-gray-50 border-t border-gray-200/50 py-12 sm:py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 border border-purple-200/50 rounded-full mb-4">
                <Scale className="w-3.5 h-3.5 text-purple-500" />
                <span className="text-xs font-sans-tech text-purple-600 font-medium">Judicial Precedents</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl font-light text-gray-900 mb-3">
                AI <span className="italic text-purple-500">Cases</span>
              </h2>
              <p className="text-gray-600 font-sans-tech text-sm sm:text-base max-w-xl">
                Curated selection of binding standards and landmark litigation involving AI in Mexico’s courts.
              </p>
            </div>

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

          <PrecedentCards cases={casosPortada} loading={loadingCasos} locale="en" />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4">
            <Link
              href="/en/casos-ia"
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white font-sans-tech text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Scale size={16} />
              View all {casosStats.total || ''} judicial cases &amp; standards
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <RegistroAnuncios anuncios={anuncios} stats={stats} loading={loadingAnuncios} error={errorAnuncios} locale="en" />
    </div>
  );
}
