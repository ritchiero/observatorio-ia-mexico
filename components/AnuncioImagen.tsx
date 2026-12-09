'use client';

import { useState } from 'react';
import { anuncioContexto, anuncioPhoto } from '@/lib/anuncio-visual';
import { anuncioFotoEvento } from '@/lib/anuncio-foto-evento';
import AnuncioFotoEvento from '@/components/AnuncioFotoEvento';

export default function AnuncioImagen({
  item, locale, eager = false, detail = false,
}: {
  item: { id: string; titulo: string; dependencia?: string; imagen?: unknown };
  locale: 'es' | 'en';
  eager?: boolean;
  detail?: boolean;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const event = anuncioFotoEvento(item.id);
  if (event?.xPost) return <AnuncioFotoEvento event={event} locale={locale} />;
  const en = locale === 'en';
  const existing = anuncioPhoto(item.imagen, item.id);
  const contextual = anuncioContexto(item.id, item.titulo, item.dependencia);
  const archival = Boolean(existing && !failed.includes(existing));
  const photo = archival ? existing : contextual?.src;
  if (!photo || failed.includes(photo)) return null;

  const description = !archival && contextual ? (en ? contextual.titleEn : contextual.titleEs) : '';
  const credit = !archival && contextual ? contextual : undefined;
  const label = archival ? (en ? 'Archive image' : 'Imagen de archivo') : (en ? 'Context photo' : 'Foto de contexto');

  return (
    <figure className="min-w-0" data-announcement-image>
      <div className="aspect-3/2 overflow-hidden rounded-sm bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt={description} width={320} height={213} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(previous => [...previous, photo])} className="size-full object-cover" />
      </div>
      <figcaption className={detail ? 'mt-2 text-xs leading-relaxed text-slate-600' : 'mt-1 text-[11px] leading-snug text-slate-600'}>
        {credit ? (
          <>
            <a href={credit.source} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${description}. ${credit.author}, ${credit.license}`} className="underline decoration-slate-300 underline-offset-2 hover:text-blue-800">{label}</a>
            {detail && (
              <>
                <span> · {description}</span>
                <span className="block">
                  {credit.author} · {credit.licenseUrl ? <a href={credit.licenseUrl} rel="noopener noreferrer" target="_blank" className="underline underline-offset-2">{credit.license}</a> : (en ? 'Public domain (U.S.)' : 'Dominio público (EE. UU.)')}
                  {' · '}{en ? 'Resized and cropped for display' : 'Redimensionada y recortada para su presentación'}
                </span>
              </>
            )}
          </>
        ) : label}
        {detail && event && (
          <a href={event.source} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs text-slate-600 underline underline-offset-2">{event.sourceName}</a>
        )}
      </figcaption>
    </figure>
  );
}
