import { renderObservatorioCard } from '@/lib/social-card';

export const runtime = 'edge';
export const alt = 'Observatorio IA México: legislación, gobierno y justicia';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return renderObservatorioCard();
}
