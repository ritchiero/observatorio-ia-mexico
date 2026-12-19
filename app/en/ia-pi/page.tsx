import type { Metadata } from 'next';
import { cargarDossierPI } from '@/lib/ia-pi-server';
import DossierIaPi from '@/components/DossierIaPi';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'AI & Intellectual Property in Mexico — Live Dossier',
  description:
    'Live cross-pillar dossier of judicial cases, legal criteria, LFDA copyright bills, and public-sector actions (IMPI, INDAUTOR, SCJN) on AI and intellectual property in Mexico.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/en/ia-pi',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/ia-pi',
      en: 'https://www.observatorio-ia-mexico.com/en/ia-pi',
    },
  },
};

export default async function IaPiPageEn() {
  const data = await cargarDossierPI();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'AI & Intellectual Property in Mexico — Observatorio IA México',
    description:
      'Live thematic dossier of judicial cases, legislative bills, and public-sector initiatives on AI and intellectual property in Mexico.',
    url: 'https://www.observatorio-ia-mexico.com/en/ia-pi',
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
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
      <DossierIaPi data={data} locale="en" />
    </>
  );
}
