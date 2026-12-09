import type { anuncioFotoEvento } from '@/lib/anuncio-foto-evento';

export default function AnuncioFotoEvento({
  event, locale,
}: {
  event: NonNullable<ReturnType<typeof anuncioFotoEvento>>;
  locale: 'es' | 'en';
}) {
  if (!event.xPost) return null;
  const en = locale === 'en';
  const title = en ? event.titleEn : event.titleEs;
  const photo = event.kind !== 'video';
  const mediaLabel = photo ? (en ? 'Event photos' : 'Fotos del evento') : (en ? 'Event video' : 'Video del evento');
  const source = event.xSource ?? event.source;

  return (
    <figure className="w-full min-w-0 max-w-[34.5rem]" data-event-photo={event.kind ?? 'photo'}>
      <iframe
        title={`${mediaLabel}: ${title}`}
        src={`https://platform.twitter.com/embed/Tweet.html?id=${event.xPost}&dnt=true&lang=${locale}&hideThread=true`}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-popups"
        referrerPolicy="no-referrer"
        className="block h-[630px] w-full rounded-lg border-0 sm:h-[670px]"
      />
      <figcaption className="mt-1 text-xs leading-snug text-slate-600">
        <a href={source} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-800 underline underline-offset-2">
          {en ? 'Original post' : 'Publicación original'}
        </a>
        {event.xSource && (
          <> · <a href={event.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{event.sourceName}</a></>
        )}
      </figcaption>
    </figure>
  );
}
