import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Recap mensual — IA en el Estado mexicano',
  description: 'Resumen mensual del estado de la inteligencia artificial en el aparato estatal mexicano: anuncios, legislación, casos y veredicto del mes.',
  alternates: { canonical: '/recap', languages: { es: '/recap', en: '/en/recap' } },
};

export default function Layout({ children }: { children: ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Recap mensual — IA en el Estado mexicano',
    description:
      'Cortes mensuales del estado de la inteligencia artificial en el aparato estatal mexicano: anuncios, legislación, casos judiciales y veredicto del mes.',
    url: 'https://www.observatorio-ia-mexico.com/recap',
    inLanguage: 'es-MX',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    publisher: {
      '@type': 'Organization',
      name: 'Observatorio IA México',
      url: 'https://www.observatorio-ia-mexico.com',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
