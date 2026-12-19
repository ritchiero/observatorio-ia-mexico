import type { Metadata } from 'next';
import { cargarDossierPI } from '@/lib/ia-pi-server';
import DossierIaPi from '@/components/DossierIaPi';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'IA y Propiedad Intelectual en México — Dossier vivo',
  description:
    'Cruce en vivo de casos judiciales, criterios jurídicos, iniciativas a la LFDA y acciones públicas (IMPI, INDAUTOR, SCJN) sobre inteligencia artificial y propiedad intelectual en México.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/ia-pi',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/ia-pi',
      en: 'https://www.observatorio-ia-mexico.com/en/ia-pi',
    },
  },
};

export default async function IaPiPage() {
  const data = await cargarDossierPI();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'IA y Propiedad Intelectual en México — Observatorio IA México',
    description:
      'Dossier temático vivo de casos judiciales, iniciativas legislativas y acciones públicas sobre inteligencia artificial y propiedad intelectual en México.',
    url: 'https://www.observatorio-ia-mexico.com/ia-pi',
    inLanguage: 'es-MX',
    isPartOf: {
      '@type': 'WebSite',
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
      <DossierIaPi data={data} locale="es" />
    </>
  );
}
