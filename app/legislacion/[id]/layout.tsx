import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { construirJsonLdIniciativa, OG_IMAGE_URL, serializarJsonLd } from '@/lib/seo-jsonld';
import { obtenerIniciativaSeo } from '@/lib/seo-records';

// SEO server-side de la ficha de INICIATIVA. La página es client; este layout server
// provee la metadata + los datos estructurados (schema Legislation) siempre alineados
// con las capas editoriales vigentes.
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const clip = (v: unknown, n: number): string => str(v).replace(/\s+/g, ' ').trim().slice(0, n);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/legislacion/${id}`;
  const i = await obtenerIniciativaSeo(id);
  if (!i?.titulo) return { title: 'Iniciativa legislativa de IA', alternates: { canonical: path, languages: { es: path, en: `/en${path}` } } };
  const title = str(i.titulo);
  const description =
    clip(i.descripcion, 155) || 'Iniciativa de ley sobre inteligencia artificial en México.';
  return {
    title,
    description,
    alternates: { canonical: path, languages: { es: path, en: `/en${path}` } },
    openGraph: { title, description, url: path, type: 'article', siteName: 'Observatorio IA México', locale: 'es_MX', images: [OG_IMAGE_URL], publishedTime: str(i.fecha) || undefined },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE_URL] },
  };
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const i = await obtenerIniciativaSeo(id);
  const payload = i ? construirJsonLdIniciativa(i, id, 'es') : null;
  const jsonLd = payload ? serializarJsonLd(payload) : null;
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      {children}
    </>
  );
}
