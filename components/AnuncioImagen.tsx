'use client';

import { useState } from 'react';
import { anuncioIllustration, anuncioPhoto } from '@/lib/anuncio-visual';

export default function AnuncioImagen({
  item, locale, eager = false,
}: {
  item: { id: string; titulo: string; dependencia?: string; imagen?: unknown };
  locale: 'es' | 'en';
  eager?: boolean;
}) {
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const photo = anuncioPhoto(item.imagen);
  const illustration = anuncioIllustration(item.id, item.titulo, item.dependencia);
  const hasPhoto = !!photo && photo !== failedPhoto;
  return (
    <figure className="min-w-0" data-announcement-image>
      <div className="aspect-5/3 overflow-hidden rounded-sm bg-[#ebe8e0]">
        {/* The fallback is local, decorative and is also the loading background. */}
        <div className="relative size-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={illustration} alt="" width={320} height={192} loading={eager ? 'eager' : 'lazy'} decoding="async" className="size-full object-cover" />
          {hasPhoto && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={photo} alt="" width={320} height={192} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailedPhoto(photo)} className="absolute inset-0 size-full object-cover" />
          )}
        </div>
      </div>
      {!hasPhoto && <figcaption className="mt-1 text-[11px] leading-tight text-slate-600">{locale === 'en' ? 'Illustration' : 'Ilustración'}</figcaption>}
    </figure>
  );
}
