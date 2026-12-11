import type { Metadata } from 'next';
import { getArchivo, toItem, CANONICAL_BASE } from '@/lib/hemeroteca';
import HemerotecaExplorer from '@/components/HemerotecaExplorer';
import HemerotecaHero from '@/components/HemerotecaHero';

// Server-rendered con ISR: las tarjetas van en el HTML inicial (SSR del client
// component) → indexables. El explorador filtra/ordena/busca tras la hidratación.
export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Hemeroteca — Observatorio IA México',
  description:
    'Archivo público de documentos del Poder Legislativo, Judicial y Ejecutivo relacionados con inteligencia artificial en México. Búsqueda con IA y filtros por materia, órgano, seguimiento y año.',
  alternates: {
    canonical: `${CANONICAL_BASE}/hemeroteca`,
    languages: { es: `${CANONICAL_BASE}/hemeroteca`, en: `${CANONICAL_BASE}/en/hemeroteca` },
  },
  openGraph: {
    title: 'Hemeroteca de la IA en el Estado mexicano',
    description: 'Archivo público de documentos sobre inteligencia artificial en el Estado mexicano, con búsqueda por IA y filtros.',
    url: `${CANONICAL_BASE}/hemeroteca`,
    type: 'website',
  },
};

export default async function HemerotecaPage() {
  const { fichas, parcial } = await getArchivo();
  const items = fichas.map(toItem);
  const materias = new Set(items.map((item) => item.materia)).size;
  const conPdf = items.filter((item) => item.copiaRespaldo).length;

  const stats = [
    { n: items.length, label: 'Fichas indexadas' },
    { n: items.filter(i => i.coleccion === 'legislacion').length, label: 'Legislación' },
    { n: items.filter(i => i.coleccion === 'casos').length, label: 'Registros judiciales' },
    { n: items.filter(i => i.coleccion === 'anuncios').length, label: 'Anuncios públicos' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <HemerotecaHero locale="es" stats={stats} canSearch={items.length > 0} />

      <section id="archive-search" tabIndex={-1} className="mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8">
        {parcial && <p role="status" className="mb-5 text-sm text-amber-900">No se pudieron cargar todas las colecciones. Los resultados son parciales.</p>}
        {fichas.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Aún no hay fichas publicadas.
          </div>
        ) : (
          <HemerotecaExplorer items={items} />
        )}

        <section aria-labelledby="archive-coverage" className="mt-12 border-t border-slate-300 pt-5">
          <h2 id="archive-coverage" className="font-serif-display text-2xl text-slate-950">Cobertura del archivo</h2>
          <p className="mt-4 text-sm text-slate-600">{materias} materias · {conPdf} copias en PDF.</p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400">
          Una ficha de fuente no equivale a un análisis. Las imágenes del archivo son editoriales, no evidencia documental.
        </p>
      </section>
    </div>
  );
}
