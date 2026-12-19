import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Interactive Map — AI Graph of the Mexican State',
  description:
    'Explore connections across public announcements, legislative bills, judicial cases, institutions, and AI topics in Mexico.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/en/grafo',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/grafo',
      en: 'https://www.observatorio-ia-mexico.com/en/grafo',
    },
  },
  openGraph: {
    title: 'Interactive Map · Observatorio IA México',
    description:
      'Interactive network of public AI announcements, legislation, judicial cases, and institutions in Mexico.',
    url: 'https://www.observatorio-ia-mexico.com/en/grafo',
    type: 'website',
    locale: 'en_US',
  },
};

export default function GrafoLayoutEn({ children }: { children: ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Interactive AI Graph of the Mexican State',
    description:
      'Open relational graph of government AI announcements, legislative bills, and judicial cases in Mexico.',
    url: 'https://www.observatorio-ia-mexico.com/en/grafo',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    inLanguage: 'en',
    creator: {
      '@type': 'Organization',
      name: 'Observatorio IA México',
      url: 'https://www.observatorio-ia-mexico.com/en',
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
