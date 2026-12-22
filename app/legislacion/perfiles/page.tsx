import type { Metadata } from 'next';
import PerfilRegulatorio from './PerfilRegulatorio';

export const metadata: Metadata = {
  title: 'IA: qué hace la ley ante el mismo caso',
  description: 'Compara medidas mexicanas e internacionales ante el mismo escenario, con alcance, límites y fuentes oficiales.',
  alternates: { canonical: '/legislacion/perfiles', languages: { es: '/legislacion/perfiles', en: '/en/legislacion/perfiles' } },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PerfilRegulatorio lang="es" />;
}
