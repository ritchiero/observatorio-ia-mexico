import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { criteriosDelCaso, fechasJudicialesCaso, type CasoIA } from '@/types/casos-ia';

const BASE = 'https://www.observatorio-ia-mexico.com';

async function obtenerCasoMeta(id: string): Promise<CasoIA | null> {
  try {
    const r = await fetch(`${BASE}/api/casos-ia/${id}`, { next: { revalidate: 3600 } });
    if (!r.ok) return null;
    const { caso } = await r.json();
    return caso?.nombre ? (caso as CasoIA) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const path = `/casos-ia/${id}`;
  const caso = await obtenerCasoMeta(id);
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
  const caso = await obtenerCasoMeta(id);
  const criterios = caso ? criteriosDelCaso(caso) : [];
  const jsonLd = caso
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: caso.nombre,
        description: (caso.resumen || '').slice(0, 300),
        url: `${BASE}/casos-ia/${id}`,
        identifier: caso.expedienteActual || caso.folio || id,
        author: { '@type': 'Organization', name: caso.tribunalActual || 'Poder Judicial en México' },
        publisher: { '@type': 'Organization', name: 'Observatorio IA México', url: BASE },
        datePublished: fechasJudicialesCaso(caso).principal?.fecha || undefined,
        keywords: [
          'inteligencia artificial',
          'derecho',
          'México',
          caso.materia,
          caso.temaIA,
          ...criterios.map((c) => c.clave).filter(Boolean),
        ].filter(Boolean),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
