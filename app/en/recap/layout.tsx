import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Monthly recap — AI in the Mexican State',
  description: 'Monthly summary of the state of artificial intelligence within the Mexican state apparatus: announcements, legislation, cases and the month’s verdict.',
  alternates: { canonical: '/en/recap', languages: { es: '/recap', en: '/en/recap' } },
};

export default function Layout({ children }: { children: ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Monthly recap — AI in the Mexican State',
    description:
      'Monthly snapshots of artificial intelligence across the Mexican state: announcements, legislation, judicial cases, and the month’s verdict.',
    url: 'https://www.observatorio-ia-mexico.com/en/recap',
    inLanguage: 'en',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    publisher: {
      '@type': 'Organization',
      name: 'Observatorio IA México',
      url: 'https://www.observatorio-ia-mexico.com/en',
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
