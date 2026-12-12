'use client';

import { esFichaGrafo, hrefFichaGrafo, urlFuenteGrafo, type NodoBusqueda } from '@/lib/grafo-busqueda-local';

const tipos = {
  es: { anuncio: 'Anuncio', iniciativa: 'Iniciativa', caso: 'Caso', tema: 'Tema', actor: 'Organización', camara: 'Cámara', persona: 'Persona' },
  en: { anuncio: 'Announcement', iniciativa: 'Bill', caso: 'Case', tema: 'Topic', actor: 'Organization', camara: 'Chamber', persona: 'Person' },
};

const estados: Record<string, [string, string]> = {
  aprobada: ['Aprobada', 'Approved'], archivada: ['Archivada', 'Archived'],
  desechada_termino: ['Desechada por término', 'Discarded (term expired)'],
  en_comisiones: ['En comisiones', 'In committee'], en_discusion: ['En discusión', 'Under debate'],
  en_proceso: ['En proceso', 'In progress'], en_elaboracion: ['En elaboración', 'Drafting'],
  presentada: ['Presentada', 'Introduced'], presentado: ['Presentado', 'Introduced'],
  publicada: ['Publicada', 'Published'], turnada: ['Turnada', 'Referred'],
  recibida: ['Recibida', 'Received'], rechazada: ['Rechazada', 'Rejected'],
  prometido: ['Prometido', 'Promised'], operando: ['Operando', 'Operating'],
  en_desarrollo: ['En desarrollo', 'In development'], incumplido: ['Incumplido', 'Unfulfilled'],
  concluido: ['Concluido', 'Completed'], abandonado: ['Abandonado', 'Abandoned'],
  resuelto: ['Resuelto', 'Resolved'],
};

const colores: Record<string, string> = {
  anuncio: '#22d3ee', iniciativa: '#7ea2ff', caso: '#c084fc',
  actor: '#94a3b8', camara: '#7ea2ff', tema: '#34d399', persona: '#fbbf24',
};

const formatos = {
  es: new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'UTC' }),
  en: new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }),
};

export default function GrafoResultados({
  results, hidden, locale, cutoff, onClear, onClose, onSelect,
}: {
  results: NodoBusqueda[]; hidden: number; locale: 'es' | 'en'; cutoff: number | null;
  onClear: () => void; onClose: () => void; onSelect: (id: string) => void;
}) {
  const en = locale === 'en';
  return (
    <section aria-label={en ? 'Map matches' : 'Coincidencias en el mapa'} data-testid="map-search-results"
      className="max-h-[34dvh] max-w-lg overflow-auto overscroll-contain rounded-xl border border-slate-700 bg-slate-900/95 backdrop-blur">
      <div className="flex min-h-9 items-center justify-between gap-2 px-3 text-xs text-slate-300">
        <span role="status">{results.length ? (en ? 'Map matches' : 'Coincidencias en el mapa')
          : hidden ? (en ? 'Your filters hide all matches.' : 'Tus filtros ocultan todas las coincidencias.')
          : (en ? 'No matches on the map.' : 'Sin coincidencias en el mapa.')}</span>
        <button type="button" className="shrink-0 py-2 text-cyan-200 hover:underline" onClick={onClose}>{en ? 'Hide results' : 'Ocultar resultados'}</button>
      </div>
      {hidden > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-3 pb-2 text-xs text-amber-200">
          {results.length > 0 && <span>{en ? 'More matches outside your filters.' : 'Hay más coincidencias fuera de tus filtros.'}</span>}
          <button type="button" data-testid="map-search-clear" className="min-h-8 text-cyan-200 underline" onClick={onClear}>
            {en ? 'Clear filters' : 'Quitar filtros'}
          </button>
        </div>
      )}
      {results.length ? (
        <ul className="divide-y divide-slate-800">
          {results.map(n => {
            const esFicha = esFichaGrafo(n);
            const href = hrefFichaGrafo(n.href, locale);
            const tipo = tipos[locale][n.type as keyof typeof tipos.es] ?? n.type;
            const fecha = n.fecha ? new Date(n.fecha) : null;
            const fechaLabel = fecha && !Number.isNaN(+fecha) && (cutoff === null || fecha.getUTCFullYear() <= cutoff)
              ? formatos[locale].format(fecha) : null;
            const estado = n.status
              ? estados[n.status.toLowerCase()]?.[en ? 1 : 0] ?? n.status.replaceAll('_', ' ')
              : null;
            const sourceUrl = urlFuenteGrafo(n.fuenteUrl);
            const source = sourceUrl ? n.fuenteTitulo ?? new URL(sourceUrl).hostname.replace(/^www\./, '') : n.fuente;
            const content = <><span className="line-clamp-2 min-w-0">{n.label}</span><span aria-hidden="true" className="shrink-0 text-cyan-200">{href ? '↗' : '◎'}</span></>;
            const rowClass = 'flex w-full items-start justify-between gap-2 text-left text-sm font-medium leading-snug text-slate-100 hover:text-cyan-200 focus-visible:outline-cyan-300';
            return (
              <li key={n.id} className="px-3 py-2 hover:bg-slate-800/75">
                <div className="mb-1 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: colores[n.type] ?? '#94a3b8' }} />{tipo}
                  </span>
                  {esFicha && fechaLabel && <time dateTime={n.fecha}>· {fechaLabel}</time>}
                  {esFicha && cutoff === null && estado && <span>· {estado}</span>}
                </div>
                {href
                  ? <a href={href} data-graph-suggestion className={rowClass}>{content}</a>
                  : <button type="button" data-graph-suggestion className={rowClass} onClick={() => onSelect(n.id)}>{content}</button>}
                {esFicha && cutoff === null && (
                  <div className="mt-1 text-[11px] text-slate-300">
                    {sourceUrl
                      ? <a href={sourceUrl} target="_blank" rel="noreferrer noopener" className="text-cyan-200 underline underline-offset-2">
                          {en ? 'Source: ' : 'Fuente: '}{source}
                        </a>
                      : source
                        ? <span>{en ? 'Institution: ' : 'Institución: '}{source}</span>
                        : <span>{en ? 'No source listed' : 'Sin fuente citada'}</span>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : !hidden && (
        <a href={en ? '/en/grafo/tabla' : '/grafo/tabla'} className="inline-flex min-h-9 items-center px-3 text-xs text-cyan-200 underline">
          {en ? 'View table' : 'Ver tabla'}
        </a>
      )}
    </section>
  );
}
