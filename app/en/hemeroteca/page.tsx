import type { Metadata } from 'next';
import { getArchivo, toItemEn, CANONICAL_BASE } from '@/lib/hemeroteca';
import HemerotecaExplorerEn from '@/components/HemerotecaExplorerEn';
import HemerotecaHero from '@/components/HemerotecaHero';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Archive — Observatorio IA México',
  description:
    'Public archive of Legislative, Judicial and Executive branch documents related to artificial intelligence in Mexico. Filterable by topic, branch, status and year.',
  alternates: {
    canonical: `${CANONICAL_BASE}/en/hemeroteca`,
    languages: { es: `${CANONICAL_BASE}/hemeroteca`, en: `${CANONICAL_BASE}/en/hemeroteca` },
  },
  openGraph: {
    title: 'Archive of AI in the Mexican state',
    description: 'Public archive of documents about artificial intelligence in the Mexican state, with AI-assisted search and filters.',
    url: `${CANONICAL_BASE}/en/hemeroteca`,
    type: 'website',
    locale: 'en_US',
  },
};

export default async function HemerotecaPageEn() {
  const { fichas, parcial } = await getArchivo('en');
  const items = fichas.map(toItemEn);
  const materias = new Set(items.map((item) => item.materia)).size;
  const conPdf = items.filter((item) => item.copiaRespaldo).length;

  const stats = [
    { n: items.length, label: 'Indexed records' },
    { n: items.filter(i => i.coleccion === 'legislacion').length, label: 'Legislative records' },
    { n: items.filter(i => i.coleccion === 'casos').length, label: 'Court records' },
    { n: items.filter(i => i.coleccion === 'anuncios').length, label: 'Public announcements' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <HemerotecaHero locale="en" stats={stats} canSearch={items.length > 0} />

      <section id="archive-search" tabIndex={-1} className="mx-auto max-w-7xl scroll-mt-28 px-4 py-8 sm:px-6 lg:px-8">
        {parcial && <p role="status" className="mb-5 text-sm text-amber-900">Some collections could not load. Results are partial.</p>}
        {fichas.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No records published yet.
          </div>
        ) : (
          <HemerotecaExplorerEn items={items} />
        )}

        <section aria-labelledby="archive-coverage" className="mt-12 border-t border-slate-300 pt-5">
          <h2 id="archive-coverage" className="font-serif-display text-2xl text-slate-950">Archive coverage</h2>
          <p className="mt-4 text-sm text-slate-600">{materias} subject areas · {conPdf} PDF copies.</p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400">
          An analysis and a source record are distinct. Archive artwork is editorial, not documentary evidence.
        </p>
      </section>
    </div>
  );
}
