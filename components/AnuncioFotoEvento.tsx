'use client';

import { useId, useRef, useState } from 'react';
import { anuncioFotoEvento } from '@/lib/anuncio-foto-evento';

export default function AnuncioFotoEvento({
  event, locale, detail,
}: {
  event: NonNullable<ReturnType<typeof anuncioFotoEvento>>;
  locale: 'es' | 'en';
  detail: boolean;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const en = locale === 'en';
  const title = en ? event.titleEn : event.titleEs;
  const sourceLink = en ? 'Open original post' : 'Abrir publicación original';
  const photoLink = en ? 'View event photo' : 'Ver foto del evento';

  return (
    <div className="min-w-0" data-event-photo>
      {detail && <p className="mb-2 text-sm font-medium text-slate-800">{title}</p>}
      <a
        className="inline-flex min-h-9 items-center text-xs font-semibold leading-snug text-blue-800 underline decoration-blue-300 underline-offset-4 hover:decoration-blue-800 sm:text-sm"
        aria-label={`${photoLink}: ${title}`}
        {...(event.xPost ? { 'aria-haspopup': 'dialog' as const } : {})}
        href={event.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!event.xPost || !dialog.current?.showModal ||
              e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          dialog.current.showModal();
          setOpen(true);
        }}
      >
        {photoLink}
      </a>
      {detail && (
        <a href={event.source} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs text-slate-600 underline underline-offset-2">
          {event.sourceName}
        </a>
      )}
      {event.xPost && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          aria-labelledby={id}
          className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-auto rounded-lg border border-slate-200 bg-white p-3 text-slate-950 shadow-xl backdrop:bg-slate-950/55 sm:p-4"
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <h2 id={id} className="text-base font-semibold leading-tight">{title}</h2>
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}
              className="shrink-0 rounded border border-slate-300 px-2 py-1 text-xs font-medium hover:bg-slate-100"
            >
              {en ? 'Close' : 'Cerrar'}
            </button>
          </div>
          <a href={event.source} target="_blank" rel="noopener noreferrer" className="mb-3 inline-block text-xs text-blue-800 underline underline-offset-2">{sourceLink}</a>
          {open && (
            <iframe
              title={`${photoLink}: ${title}`}
              src={`https://platform.twitter.com/embed/Tweet.html?id=${event.xPost}&dnt=true&lang=${locale}&hideThread=true`}
              sandbox="allow-scripts allow-same-origin allow-popups"
              referrerPolicy="no-referrer"
              className="block h-[min(76dvh,700px)] w-full border-0"
            />
          )}
        </dialog>
      )}
    </div>
  );
}
