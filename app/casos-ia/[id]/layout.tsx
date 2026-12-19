import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { construirJsonLdCaso, serializarJsonLd } from '@/lib/seo-jsonld';
import { obtenerCasoSeo } from '@/lib/seo-records';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/casos-ia/${id}`;
  const caso = await obtenerCasoSeo(id);
  if (caso?.nombre) {
    const desc =
      (caso.resumen || '').replace(/\s+/g, ' ').trim().slice(0, 155) ||
      'Precedente judicial sobre inteligencia artificial en México.';
    return {
      title: caso.nombre,
      description: desc,
      alternates: { canonical: path, languages: { es: path, en: `/en${path}` } },
      openGraph: { title: caso.nombre, description: desc, url: path, type: 'article' },
    };
  }
  return { title: 'Caso judicial de IA', alternates: { canonical: path, languages: { es: path, en: `/en${path}` } } };
}

export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const caso = await obtenerCasoSeo(id);
  const jsonLd = caso ? serializarJsonLd(construirJsonLdCaso(caso, id, 'es')) : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}
      {children}
    </>
  );
}
