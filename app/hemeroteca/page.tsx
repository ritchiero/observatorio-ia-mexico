import type { Metadata } from 'next';
import { getFichas, toItem, statsDe, CANONICAL_BASE } from '@/lib/hemeroteca';
import HemerotecaExplorer from '@/components/HemerotecaExplorer';

// Server-rendered con ISR: las tarjetas van en el HTML inicial (SSR del client
// component) → indexables. El explorador filtra/ordena/busca tras la hidratación.
export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Hemeroteca — Observatorio IA México',
  description:
    'Archivo verificado de documentos del Poder Legislativo, Judicial y Ejecutivo relacionados con inteligencia artificial en México. Búsqueda con IA y filtros por materia, órgano, seguimiento y año.',
  alternates: {
    canonical: `${CANONICAL_BASE}/hemeroteca`,
    languages: { es: `${CANONICAL_BASE}/hemeroteca`, en: `${CANONICAL_BASE}/en/hemeroteca` },
  },
  openGraph: {
    title: 'Hemeroteca de la IA en el Estado mexicano',
    description: 'Archivo verificado de documentos sobre inteligencia artificial en el Estado mexicano, con búsqueda por IA y filtros.',
    url: `${CANONICAL_BASE}/hemeroteca`,
    type: 'website',
  },
};

export default async function HemerotecaPage() {
  const fichas = await getFichas();
  const items = fichas.map(toItem);
  const s = statsDe(fichas);
  const materias = new Set(items.map((item) => item.materia)).size;
  const conPdf = items.filter((item) => item.copiaRespaldo).length;

  const stats = [
    { n: s.total, label: 'Fichas indexadas' },
    { n: s.diputados + s.senado, label: 'Federales' },
    { n: s.locales, label: 'Locales' },
    { n: conPdf, label: 'Copias en PDF' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-800">Hemeroteca pública</p>
          <h1 className="mt-3 max-w-4xl font-serif-display text-4xl tracking-tight text-slate-950 sm:text-5xl">Archivo de IA en el Estado mexicano</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Consulta iniciativas, resoluciones y anuncios. Ve directo al documento oficial.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {fichas.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Aún no hay fichas publicadas.
          </div>
        ) : (
          <HemerotecaExplorer items={items} />
        )}

        <section aria-labelledby="archive-coverage" className="mt-12 border-t border-slate-300 pt-5">
          <h2 id="archive-coverage" className="font-serif-display text-2xl text-slate-950">Cobertura del archivo</h2>
          <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map(({ n, label }) => (
              <div key={label} className="border-t border-slate-200 pt-3">
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="mt-1 font-serif-display text-3xl tabular-nums text-slate-950">{n}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-slate-600">{materias} materias cubiertas.</p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400">
          Síntesis del Observatorio IA México, verificadas contra la fuente oficial.
        </p>
      </section>
    </div>
  );
}
