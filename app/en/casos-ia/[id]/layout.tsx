import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { traduccionCaso } from '@/lib/i18n/traducciones';
import { construirJsonLdCaso, serializarJsonLd } from '@/lib/seo-jsonld';
import { obtenerCasoSeo } from '@/lib/seo-records';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/en/casos-ia/${id}`;
  const t = traduccionCaso(id);
  const caso = await obtenerCasoSeo(id);
  if (caso?.nombre) {
    const nombre = t?.nombre ?? caso.nombre;
    const desc =
      (t?.resumen ?? caso.resumen ?? '').replace(/\s+/g, ' ').trim().slice(0, 155) ||
      'Judicial precedent on artificial intelligence in Mexico.';
    return {
      title: nombre,
      description: desc,
      alternates: { canonical: path, languages: { es: `/casos-ia/${id}`, en: path } },
      openGraph: { title: nombre, description: desc, url: path, type: 'article', locale: 'en_US' },
    };
  }
  return { title: 'AI Judicial Case', alternates: { canonical: path, languages: { es: `/casos-ia/${id}`, en: path } } };
}

export default async function LayoutEn({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const caso = await obtenerCasoSeo(id);
  const t = traduccionCaso(id);
  const jsonLd = caso ? serializarJsonLd(construirJsonLdCaso(caso, id, 'en', t)) : null;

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
