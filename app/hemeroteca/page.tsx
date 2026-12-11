import type { Metadata } from 'next';
import { getFichas, toItem, statsDe, CANONICAL_BASE } from '@/lib/hemeroteca';
import HemerotecaExplorer from '@/components/HemerotecaExplorer';
import HemerotecaHero from '@/components/HemerotecaHero';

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
      <HemerotecaHero locale="es" stats={stats} canSearch={items.length > 0} />

      <section id="archive-search" tabIndex={-1} className="mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8">
        {fichas.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Aún no hay fichas publicadas.
          </div>
        ) : (
          <HemerotecaExplorer items={items} />
        )}

        <section aria-labelledby="archive-coverage" className="mt-12 border-t border-slate-300 pt-5">
          <h2 id="archive-coverage" className="font-serif-display text-2xl text-slate-950">Cobertura del archivo</h2>
          <p className="mt-4 text-sm text-slate-600">{materias} materias cubiertas.</p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400">
          Síntesis del Observatorio IA México, verificadas contra la fuente oficial. Las imágenes de las fichas son ilustraciones editoriales.
        </p>
      </section>
    </div>
  );
}
