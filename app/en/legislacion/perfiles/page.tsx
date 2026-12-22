import type { Metadata } from 'next';
import PerfilRegulatorio from '@/app/legislacion/perfiles/PerfilRegulatorio';

export const metadata: Metadata = {
  title: 'AI: what does the law do in the same case?',
  description: 'Compare Mexican and international measures for the same scenario, with scope, limits and official sources.',
  alternates: { canonical: '/en/legislacion/perfiles', languages: { es: '/legislacion/perfiles', en: '/en/legislacion/perfiles' } },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PerfilRegulatorio lang="en" />;
}
