import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Mapa interactivo — grafo de IA en el Estado mexicano',
  description:
    'Explora las conexiones entre anuncios públicos, iniciativas legislativas, casos judiciales, instituciones y temas de inteligencia artificial en México.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/grafo',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/grafo',
      en: 'https://www.observatorio-ia-mexico.com/en/grafo',
    },
  },
  openGraph: {
    title: 'Mapa interactivo · Observatorio IA México',
    description:
      'Red interactiva de anuncios, iniciativas, casos judiciales e instituciones de inteligencia artificial en México.',
    url: 'https://www.observatorio-ia-mexico.com/grafo',
    type: 'website',
  },
};

export default function GrafoLayout({ children }: { children: ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Mapa interactivo de IA en el Estado mexicano',
    description:
      'Grafo relacional abierto de anuncios gubernamentales, iniciativas legislativas y casos judiciales sobre inteligencia artificial en México.',
    url: 'https://www.observatorio-ia-mexico.com/grafo',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    inLanguage: 'es-MX',
    creator: {
      '@type': 'Organization',
      name: 'Observatorio IA México',
      url: 'https://www.observatorio-ia-mexico.com',
    },
    distribution: [
      {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: 'https://www.observatorio-ia-mexico.com/api/grafo',
      },
    ],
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
