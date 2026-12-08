import type { Metadata } from 'next';
import Link from 'next/link';
import { getFichasEn, toItemEn, statsDe, CANONICAL_BASE } from '@/lib/hemeroteca';
import HemerotecaExplorerEn from '@/components/HemerotecaExplorerEn';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Archive — Observatorio IA México',
  description:
    'Verified archive of Legislative, Judicial and Executive branch documents related to artificial intelligence in Mexico. Filterable by topic, branch, status and year.',
  alternates: {
    canonical: `${CANONICAL_BASE}/en/hemeroteca`,
    languages: { es: `${CANONICAL_BASE}/hemeroteca`, en: `${CANONICAL_BASE}/en/hemeroteca` },
  },
  openGraph: {
    title: 'Archive of AI in the Mexican state',
    description: 'Verified archive of documents about artificial intelligence in the Mexican state, with AI-assisted search and filters.',
    url: `${CANONICAL_BASE}/en/hemeroteca`,
    type: 'website',
    locale: 'en_US',
  },
};

export default async function HemerotecaPageEn() {
  const fichas = await getFichasEn();
  const items = fichas.map(toItemEn);
  const s = statsDe(fichas);
  const materias = new Set(items.map((item) => item.materia)).size;
  const conPdf = items.filter((item) => item.copiaRespaldo).length;

  const stats = [
    { n: s.total, label: 'Indexed records' },
    { n: s.diputados + s.senado, label: 'Federal' },
    { n: s.locales, label: 'State-level' },
    { n: conPdf, label: 'PDF copies' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-800">Public archive</p>
          <h1 className="mt-3 max-w-4xl font-serif-display text-4xl tracking-tight text-slate-950 sm:text-5xl">AI in the Mexican state: document archive</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Search legislative proposals, court decisions and announcements. Go straight to the official source.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {fichas.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No records published yet.
          </div>
        ) : (
          <HemerotecaExplorerEn items={items} />
        )}

        <section aria-labelledby="archive-coverage" className="mt-12 border-t border-slate-300 pt-5">
          <h2 id="archive-coverage" className="font-serif-display text-2xl text-slate-950">Archive coverage</h2>
          <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map(({ n, label }) => (
              <div key={label} className="border-t border-slate-200 pt-3">
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="mt-1 font-serif-display text-3xl tabular-nums text-slate-950">{n}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-slate-600">{materias} topics covered.</p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-400">
          Summaries by Observatorio IA México, verified against the official source. Content is translated from the
          original Spanish; official names of laws, courts and agencies are kept in Spanish with an English gloss.
          <Link href="/hemeroteca?hl=es" prefetch={false} className="ml-1 underline hover:text-cyan-700">Ver en español</Link>
        </p>
      </section>
    </div>
  );
}
