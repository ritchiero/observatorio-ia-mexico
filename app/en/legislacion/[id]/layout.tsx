import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { traduccionIniciativa } from '@/lib/i18n/traducciones';
import { construirJsonLdIniciativa, OG_IMAGE_URL, serializarJsonLd } from '@/lib/seo-jsonld';
import { obtenerIniciativaSeo } from '@/lib/seo-records';

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const clip = (v: unknown, n: number): string => str(v).replace(/\s+/g, ' ').trim().slice(0, n);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/en/legislacion/${id}`;
  const i = await obtenerIniciativaSeo(id);
  const t = traduccionIniciativa(id);
  if (!i?.titulo) return { title: 'AI Legislative Bill', alternates: { canonical: path, languages: { es: `/legislacion/${id}`, en: path } } };
  const title = t?.titulo ?? str(i.titulo);
  const description =
    clip(t?.descripcion ?? i.descripcion, 155) || 'Bill about artificial intelligence in Mexico.';
  return {
    title,
    description,
    alternates: { canonical: path, languages: { es: `/legislacion/${id}`, en: path } },
    openGraph: { title, description, url: path, type: 'article', siteName: 'Observatorio IA México', locale: 'en_US', images: [OG_IMAGE_URL], publishedTime: str(i.fecha) || undefined },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE_URL] },
  };
}

export default async function LayoutEn({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const i = await obtenerIniciativaSeo(id);
  const t = traduccionIniciativa(id);
  const payload = i ? construirJsonLdIniciativa(i, id, 'en', t) : null;
  const jsonLd = payload ? serializarJsonLd(payload) : null;
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      {children}
    </>
  );
}
