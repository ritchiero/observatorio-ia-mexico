import type { Metadata } from 'next';
import PerfilRegulatorio from './PerfilRegulatorio';

export const metadata: Metadata = {
  title: 'Perfil regulatorio de la IA',
  description: 'De fomentar a prohibir: iniciativas mexicanas y referencias internacionales comparadas por sus medidas.',
  alternates: { canonical: '/legislacion/perfiles', languages: { es: '/legislacion/perfiles', en: '/en/legislacion/perfiles' } },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PerfilRegulatorio lang="es" />;
}
