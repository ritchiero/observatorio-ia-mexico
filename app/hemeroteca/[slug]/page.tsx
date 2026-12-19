import HemerotecaSourceRecord from '@/components/HemerotecaSourceRecord';
import type { Metadata } from 'next';
import { ZONA_FECHAS } from '@/lib/utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Download, ExternalLink, FileDown, Landmark } from 'lucide-react';
import { getFicha, getFichas, renderMarkdown, buildTitle, buildDescription, jsonLdGraph, CANONICAL_BASE } from '@/lib/hemeroteca';
import CitaYCorreccion from '@/components/CitaYCorreccion';
import ExpedientesRelacionados from '@/components/ExpedientesRelacionados';
import '../articulo.css';

export const revalidate = 120;
export const dynamicParams = true;

export async function generateStaticParams() {
  const fichas = await getFichas();
  return fichas.filter(f => f.md).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = await getFicha(slug);
  if (!f) return { title: 'Ficha no encontrada — Hemeroteca' };
  const url = `${CANONICAL_BASE}/hemeroteca/${f.slug}`;
  if (!f.md) return {
    title: f.titulo,
    robots: { index: false, follow: true },
    description: 'Ficha de hemeroteca con enlaces a la documentación disponible.',
    alternates: { canonical: url, languages: { es: `${CANONICAL_BASE}/hemeroteca/${f.slug}`, en: `${CANONICAL_BASE}/en/hemeroteca/${f.slug}` } },
  };
  const title = buildTitle(f);
  const description = buildDescription(f);
  const image = `${CANONICAL_BASE}/og-image.png`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: { es: url, en: `${CANONICAL_BASE}/en/hemeroteca/${f.slug}` } },
    openGraph: { title, description, url, type: 'article', siteName: 'Observatorio IA México', locale: 'es_MX', images: [image], publishedTime: f.fecha },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

function fmtFecha(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('es-MX', { timeZone: ZONA_FECHAS, day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return '';
  }
}

export default async function FichaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = await getFicha(slug);
  if (!f) notFound();
  if (!f.md) return <HemerotecaSourceRecord ficha={f} locale='es' />;

  const html = renderMarkdown(f.md);

  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdGraph(f) }} />

      <nav aria-label="breadcrumb" className="text-sm text-gray-500 mb-6">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-cyan-700 transition-colors">Inicio</Link></li>
          <li aria-hidden="true" className="text-gray-300">/</li>
          <li><Link href="/hemeroteca" className="hover:text-cyan-700 transition-colors">Hemeroteca</Link></li>
          <li aria-hidden="true" className="text-gray-300">/</li>
          <li aria-current="page" className="text-gray-700 truncate max-w-[55%]">{f.titulo}</li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 mb-5 pb-3 border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-2">
          {f.camara && <span className="px-2 py-0.5 rounded bg-gray-100">{f.camara}</span>}
          {f.fecha && <time dateTime={f.fecha}>{fmtFecha(f.fecha)}</time>}
          {f.estatus && <span className="capitalize">· {f.estatus.replace(/_/g, ' ')}</span>}
          {f.proponente && <span>· {f.proponente}</span>}
        </div>
        {f.coleccion === 'legislacion' && (
          <Link
            href={`/legislacion/${f.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 hover:text-cyan-900 underline underline-offset-2"
          >
            <Landmark className="w-3.5 h-3.5" />
            Ver trámite legislativo completo →
          </Link>
        )}
      </div>

      <article className="articulo-md" dangerouslySetInnerHTML={{ __html: html }} />

      <div className="mt-10 flex flex-wrap gap-3 border-t border-gray-200 pt-6">
        {f.coleccion === 'legislacion' && (
          <Link href={`/legislacion/${f.id}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors">
            <Landmark className="w-4 h-4" /> Expediente y línea de trámite
          </Link>
        )}
        {f.urlPDF && f.urlPDF !== f.copiaRespaldo && (
          <a href={f.urlPDF} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition-colors">
            <Download className="w-4 h-4" /> PDF oficial
          </a>
        )}
        {f.copiaRespaldo && (
          <a href={f.copiaRespaldo} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition-colors">
            <Download className="w-4 h-4" /> {f.urlPDF && f.urlPDF !== f.copiaRespaldo ? 'Copia de respaldo (PDF)' : 'Descargar copia (PDF)'}
          </a>
        )}
        {f.urlGaceta && (
          <a href={f.urlGaceta} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors">
            <ExternalLink className="w-4 h-4" /> Fuente oficial
          </a>
        )}
        <a href={`/api/hemeroteca/${f.slug}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors">
          <FileDown className="w-4 h-4" /> Versión Markdown
        </a>
      </div>

      <ExpedientesRelacionados
        origen={{
          id: f.id,
          pilar: 'iniciativa',
          titulo: f.titulo,
          proponente: f.proponente,
          temas: f.tematicas,
          texto: f.resumen,
        }}
        locale="es"
      />

      <CitaYCorreccion
        titulo={f.titulo}
        ruta={`/hemeroteca/${f.slug}`}
        fechaReferencia={f.fecha}
        tipoRegistro="hemeroteca"
        locale="es"
      />
    </main>
  );
}
