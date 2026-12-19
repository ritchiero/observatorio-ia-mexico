'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Landmark, Scale, Megaphone, Network } from 'lucide-react';
import {
  calcularRelacionados,
  type CatalogoCruzado,
  type ExpedienteRelacionado,
  type OrigenRelacion,
  type PilarTipo,
} from '@/lib/relacionados';

let cacheCatalogo: Promise<CatalogoCruzado> | null = null;

function cargarCatalogo(): Promise<CatalogoCruzado> {
  if (!cacheCatalogo) {
    const fetchJson = (url: string): Promise<Record<string, unknown>> =>
      fetch(url)
        .then((r) => (r.ok ? (r.json() as Promise<Record<string, unknown>>) : {}))
        .catch(() => ({}));
    cacheCatalogo = Promise.all([
      fetchJson('/api/anuncios'),
      fetchJson('/api/iniciativas'),
      fetchJson('/api/casos-ia'),
    ]).then(([a, i, c]) => ({
      anuncios: Array.isArray(a.anuncios) ? (a.anuncios as Record<string, unknown>[]) : [],
      iniciativas: Array.isArray(i.data) ? (i.data as Record<string, unknown>[]) : [],
      casos: Array.isArray(c.casos) ? (c.casos as Record<string, unknown>[]) : [],
    }));
  }
  return cacheCatalogo;
}

const PILAR_META: Record<PilarTipo, { es: string; en: string; cls: string }> = {
  anuncio: { es: 'Ejecutivo · Anuncio', en: 'Executive · Announcement', cls: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  iniciativa: { es: 'Legislativo · Iniciativa', en: 'Legislative · Bill', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  caso: { es: 'Judicial · Caso / Criterio', en: 'Judicial · Case / Standard', cls: 'bg-purple-50 text-purple-800 border-purple-200' },
};

function PilarIcon({ pilar }: { pilar: PilarTipo }) {
  if (pilar === 'iniciativa') return <Landmark className="h-3.5 w-3.5" />;
  if (pilar === 'caso') return <Scale className="h-3.5 w-3.5" />;
  return <Megaphone className="h-3.5 w-3.5" />;
}

interface Props {
  origen: OrigenRelacion;
  locale?: 'es' | 'en';
}

export default function ExpedientesRelacionados({ origen, locale = 'es' }: Props) {
  const [items, setItems] = useState<ExpedienteRelacionado[]>([]);
  const [loaded, setLoaded] = useState(false);

  const en = locale === 'en';
  const grafoHref = `${en ? '/en' : ''}/grafo?q=${encodeURIComponent((origen.titulo || '').slice(0, 50))}`;

  useEffect(() => {
    let active = true;
    cargarCatalogo().then((cat) => {
      if (!active) return;
      setItems(calcularRelacionados(origen, cat, locale));
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [origen.id, origen.pilar, origen.titulo, origen.dependencia, origen.proponente, origen.tribunal, locale]);

  if (!loaded || items.length === 0) return null;

  return (
    <section
      aria-label={en ? 'Related records across branches' : 'Expedientes relacionados en los tres poderes'}
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-700">
            {en ? 'Cross-branch context' : 'Cruce entre poderes'}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl text-slate-900">
            {en ? 'Related records in the Observatory' : 'Expedientes relacionados en otros poderes'}
          </h2>
        </div>
        <Link
          href={grafoHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800 hover:underline underline-offset-4"
        >
          <Network className="h-3.5 w-3.5" />
          {en ? 'Explore connections in the map' : 'Explorar conexiones en el mapa'}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const meta = PILAR_META[item.pilar];
          return (
            <Link
              key={`${item.pilar}-${item.id}`}
              href={item.href}
              className="group flex flex-col justify-between rounded-lg border border-slate-200 p-4 hover:border-cyan-400 hover:bg-slate-50/70 transition-colors"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.cls}`}>
                    <PilarIcon pilar={item.pilar} />
                    {en ? meta.en : meta.es}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-cyan-800 line-clamp-2 leading-snug">
                  {item.titulo}
                </h3>
                {item.subtitulo && (
                  <p className="mt-1 text-xs text-slate-500 line-clamp-1">{item.subtitulo}</p>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                <span className="truncate">{item.motivo}</span>
                <ArrowRight className="h-3 w-3 shrink-0 text-cyan-700 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
