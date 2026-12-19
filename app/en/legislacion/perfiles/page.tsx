import type { Metadata } from 'next';
import PerfilRegulatorio from '@/app/legislacion/perfiles/PerfilRegulatorio';

export const metadata: Metadata = {
  title: 'AI regulatory profiles',
  description: 'From promotion to prohibition: compare Mexican proposals with international policy instruments.',
  alternates: { canonical: '/en/legislacion/perfiles', languages: { es: '/legislacion/perfiles', en: '/en/legislacion/perfiles' } },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PerfilRegulatorio lang="en" />;
}
