'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

import { consolidatedRunState, dateOf, selectEntries, validDate, type Actividad, type Entrada, type RegistroPortada } from './novedades-data';
import { notasEditoriales } from './novedades-editoriales';
import styles from './novedades.module.css';
export type { RegistroPortada } from './novedades-data';

type Locale = 'es' | 'en';

const copy = {
  es: {
    latest: 'Qué cambió', subtitle: 'Cambios en leyes, tribunales y gobierno, con sus fuentes.',
    previous: 'Noticia anterior', next: 'Siguiente noticia',
    editorial: 'Última novedad verificada', published: 'Última novedad con fecha de registro', review: 'Última revisión automatizada', unknown: 'Sin dato confirmado',
    partial: 'Cobertura parcial', senate: 'Sin sesiones del Senado recuperadas', completed: 'Barrido reportado como completo',
    failed: 'Revisión con fallos', source: 'Consultar fuente', activity: 'Ver bitácora', method: 'Cómo verificamos los datos',
    legislacion: 'Iniciativa', anuncio: 'Gobierno', 'casos-ia': 'Caso judicial', update: 'Actualización registrada', recorded: 'Registrado',
    reading: 'Consultando el registro…', empty: 'No hay novedades disponibles en este momento.',
  },
  en: {
    latest: 'What changed', subtitle: 'Developments in legislation, courts and government, with sources.',
    previous: 'Previous story', next: 'Next story',
    editorial: 'Latest verified development', published: 'Latest development with a recorded date', review: 'Latest automated source check', unknown: 'Not confirmed',
    partial: 'Partial coverage', senate: 'No Senate sessions retrieved', completed: 'Run reported complete',
    failed: 'Source check reported errors', source: 'View source', activity: 'View activity log', method: 'How we verify the data',
    legislacion: 'Bill', anuncio: 'Government', 'casos-ia': 'Court case', update: 'Update recorded', recorded: 'Recorded',
    reading: 'Checking the register…', empty: 'Recent developments are unavailable right now.',
  },
} as const;

const stages: Record<string, [string, string]> = {
  turnada: ['Turnada a comisión', 'Referred to committee'],
  en_comisiones: ['En comisiones', 'In committee'],
  sin_turno_confirmado: ['Sin turno confirmado', 'Referral not confirmed'],
  presentada: ['Presentada', 'Introduced'],
  dictaminada: ['Dictaminada', 'Reported'],
  aprobada: ['Aprobada', 'Passed'],
  publicada: ['Publicada', 'Published'],
  desechada_termino: ['Desechada', 'Discarded'],
  archivada: ['Archivada', 'Archived'],
  rechazada: ['Rechazada', 'Rejected'],
  prometido: ['Anunciado', 'Announced'],
  en_desarrollo: ['En desarrollo', 'In development'],
  operando: ['Operando', 'Operational'],
  incumplido: ['Incumplido', 'Commitment unmet'],
  concluido: ['Concluido', 'Completed'],
  abandonado: ['Abandonado', 'Abandoned'],
  en_proceso: ['En trámite', 'In progress'],
  resuelto: ['Resuelto', 'Decided'],
};

// Editorial headlines link to the full official titles in the record.
const displayTitles: Record<string, [string, string]> = {
  'y5aq4FslHDViHPG8oXiY': ['Proponen facultar al Congreso para legislar sobre IA', 'Proposal would give Congress the power to legislate on AI'],
  'FZ6tDMAYJAQJFierQN0u': ['Proponen crear una agencia nacional de supervisión de IA', 'Bill proposes a national AI oversight agency'],
  'fbhh9jDcLkPFgOm9a0Hn': ['Proponen identificar y rastrear contenido generado con IA', 'Bill proposes identifying and tracing AI-generated content'],
  'sil-senado-5199770': ['Proponen que la UAM investigue inteligencia artificial', 'Senate proposal would add AI research to UAM’s remit'],
  'LaBR3rQ7RbR0N5ZPsI8Y': ['Proponen una ley federal para el desarrollo y la regulación de la IA', 'Proposal for a federal AI development and regulation law'],
  'cLkaW8r3HsSoN6GHB3DE': ['Proponen proteger la función docente frente a la IA', 'Bill would protect the role of teachers as AI is adopted'],
  'I2nHjVZcLjoFed67k5MA': ['SECIHTI y ATDT avanzan en la articulación del clúster de cómputo e IA', 'SECIHTI and ATDT move forward on a computing and AI consortium'],
};

const editorialSummaries: Record<string, [string, string]> = {
  'y5aq4FslHDViHPG8oXiY': [
    'El proyecto reformaría el artículo 73 de la Constitución. No expide una ley de IA.',
    'The bill would amend Article 73 of the Constitution. It would not enact an AI law.',
  ],
  'FZ6tDMAYJAQJFierQN0u': [
    'La iniciativa plantea incorporar la agencia a la ley general de ciencia y tecnología.',
    'The bill would add the agency to the general science and technology law.',
  ],
  'fbhh9jDcLkPFgOm9a0Hn': [
    'El proyecto modificaría la ley de telecomunicaciones y radiodifusión.',
    'The bill would amend telecommunications and broadcasting law.',
  ],
};

function EntryDate({ value, locale }: { value: string; locale: Locale }) {
  return <time dateTime={value}>{new Intl.DateTimeFormat(locale === 'es' ? 'es-MX' : 'en-US', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(value))}</time>;
}

function Story({ item, locale }: { item: Entrada; locale: Locale }) {
  const t = copy[locale];
  const prefix = locale === 'en' ? '/en' : '';
  const { registro: r, clase, fecha, fuente } = item;
  const index = locale === 'en' ? 1 : 0;
  const note = item.notaEditorial?.[locale];
  const fichaCaso = item.notaEditorial?.fichaCaso;
  const title = note?.titulo || displayTitles[r.id]?.[index] || r.titulo || r.nombre || '';
  const statusRaw = r.estatus || r.status || r.estado;
  const status = note?.estado ?? (statusRaw ? stages[statusRaw]?.[index] : undefined);
  const rawFallback = (r.articuloResumen || r.resumen || r.descripcion || '').replace(/\s+/g, ' ').trim();
  const clippedFallback = rawFallback
    ? rawFallback.length > 150
      ? `${rawFallback.slice(0, 147).replace(/\s+\S*$/, '')}…`
      : rawFallback
    : undefined;
  const summary = note?.resumen ?? editorialSummaries[r.id]?.[index] ?? clippedFallback;
  return (
    <article className={styles.card}>
      <header className={`font-serif-display ${styles.title} ${title.length > 105 ? styles.longTitle : ''}`}>
        <h3 className="inline font-medium text-[#181b16]">
          {fichaCaso ? <Link href={`${prefix}/casos-ia/${fichaCaso}`} className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f5341]">{title}</Link> : note ? <a href={fuente} className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f5341]">
            {title}
          </a> : <Link href={`${prefix}/${clase}/${encodeURIComponent(r.id)}`} className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f5341]">
            {title}
          </Link>}{summary && !/[.!?…]$/.test(title) ? '.' : null}
        </h3>
        {summary && <p className="inline text-[#55584e]">{' '}{summary}</p>}
      </header>

      <div className="flex items-end justify-between gap-4">
        <svg aria-hidden="true" className="mb-1 size-9 shrink-0 text-[#666b5e] sm:size-11" viewBox="0 0 42 42" fill="currentColor">
          <circle cx="21" cy="4" r="2.75" /><circle cx="33" cy="9" r="2.75" />
          <circle cx="38" cy="21" r="2.75" /><circle cx="33" cy="33" r="2.75" />
          <circle cx="21" cy="38" r="2.75" /><circle cx="9" cy="33" r="2.75" />
          <circle cx="4" cy="21" r="2.75" /><circle cx="9" cy="9" r="2.75" />
        </svg>
        <div className="min-w-0 text-right font-sans-tech text-xs leading-relaxed text-[#50544a]">
          <p className="flex flex-wrap justify-end gap-x-1.5">
            <span>{note?.etiqueta ?? (item.actualizacion ? t.update : t[clase])}</span><span aria-hidden="true">·</span>
            <span>{item.fechaDeRegistro && !item.actualizacion ? t.recorded + ' ' : null}<EntryDate value={fecha} locale={locale} /></span>
            {status && <><span aria-hidden="true">·</span><span>{status}</span></>}
          </p>
          {fuente && <a href={fuente} className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#273d31] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
            {t.source}<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only">: {title}</span>
          </a>}
        </div>
      </div>
    </article>
  );
}

export default function Novedades({ iniciativas, anuncios, casos, loading, locale = 'es' }: {
  iniciativas: RegistroPortada[]; anuncios: RegistroPortada[]; casos: RegistroPortada[]; loading: boolean; locale?: Locale;
}) {
  const [actividad, setActividad] = useState<Actividad[] | null>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const [position, setPosition] = useState({ start: true, end: true });
  const updatePosition = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const start = rail.scrollLeft <= 2;
    const end = rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 2;
    setPosition(last => last.start === start && last.end === end ? last : { start, end });
  }, []);
  const step = (direction: -1 | 1) => {
    const rail = railRef.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;
    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const t = copy[locale];
  const prefix = locale === 'en' ? '/en' : '';
  const anchor = locale === 'en' ? 'latest-ai-bills' : 'novedades-legislativas';

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => { setActividad([]); controller.abort(); }, 12_000);
    fetch('/api/actividad?limit=80', { signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error('Activity unavailable'); return res.json(); })
      .then(body => setActividad(Array.isArray(body.actividad)
        ? body.actividad.filter((a: Actividad) => a && validDate(a.fecha)).sort((a: Actividad, b: Actividad) => dateOf(b.fecha!) - dateOf(a.fecha!))
        : []))
      .catch(() => { if (!controller.signal.aborted) setActividad([]); })
      .finally(() => window.clearTimeout(timeout));
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, []);

  const entries = useMemo(() => selectEntries(actividad || [], { legislacion: iniciativas, anuncio: anuncios, 'casos-ia': casos }, notasEditoriales), [actividad, anuncios, iniciativas, casos]);
  const stories = entries.slice(0, 3);
  const storyCount = stories.length;
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const observer = new ResizeObserver(updatePosition);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [storyCount, updatePosition]);
  const latest = entries.find(e => e.registroNuevo)?.registroNuevo;
  const latestEditorial = entries.find(e => e.notaEditorial)?.fecha;
  const review = actividad?.find(a => a.tipo?.startsWith('agente_') && /^Corrida consolidada\b/.test(a.descripcion || ''));
  const runState = consolidatedRunState(review);
  const senateGap = runState === 'partial' && actividad?.some(a =>
    validDate(a.fecha) && review?.fecha && dateOf(review.fecha) - dateOf(a.fecha) >= 0 &&
    dateOf(review.fecha) - dateOf(a.fecha) < 3_600_000 &&
    /Agente de legislaci[oó]n con cobertura incompleta/i.test(a.descripcion || '') &&
    /Senado 0 sesi[oó]n/i.test(a.descripcion || ''),
  );
  const state = runState ? t[runState] : null;

  const button = 'inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#6C7467] bg-[#F8F7F2]/75 text-[#262C23] hover:bg-[#F8F7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f5341] disabled:opacity-40';
  return (
    <section id={anchor} aria-labelledby={`${anchor}-heading`} className={`scroll-mt-24 border-y border-[#D3D4C9] py-9 sm:py-13 lg:py-16 ${styles.section}`}>
      <header className={`mb-5 flex items-end justify-between gap-3 sm:mb-7 ${styles.inset}`}>
        <div>
          <h2 id={`${anchor}-heading`} className="font-serif-display text-[clamp(2.4rem,5.4vw,4.125rem)] font-medium leading-[0.95] tracking-[-0.035em]">{t.latest}</h2>
          <p className="mt-2.5 max-w-sm font-sans-tech text-sm leading-relaxed text-[#44483e]">{t.subtitle}</p>
        </div>
        {storyCount > 1 && <div className="flex shrink-0 gap-1.5">
          <button type="button" className={button} aria-controls={`${anchor}-stories`} aria-label={t.previous} disabled={position.start} onClick={() => step(-1)}>
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <button type="button" className={button} aria-controls={`${anchor}-stories`} aria-label={t.next} disabled={position.end} onClick={() => step(1)}>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>}
      </header>

      {storyCount > 0 ? (
        <ol id={`${anchor}-stories`} ref={railRef} onScroll={updatePosition} className={styles.rail}>
          {stories.map(item => <li key={`${item.clase}/${item.registro.id}`}><Story item={item} locale={locale} /></li>)}
        </ol>
      ) : <p role="status" className="mx-auto max-w-6xl px-4 py-8 font-sans-tech text-sm text-[#44483e] sm:px-6">{loading || actividad === null ? t.reading : t.empty}</p>}

      <footer className={`mt-4 sm:mt-6 ${styles.inset}`}>
        <div className="border-t border-[#606656]/35 pt-3 sm:pt-4">
          {state && <p className={`flex flex-wrap items-baseline gap-x-2 font-sans-tech text-xs leading-relaxed ${runState === 'completed' ? 'text-[#39483B]' : 'text-[#684716]'}`}>
            <span className="font-semibold">{state}</span>{senateGap && <><span aria-hidden="true">·</span><span>{t.senate}</span></>}
          </p>}
          <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-sans-tech text-xs leading-relaxed text-[#44483e]">
            {latestEditorial && <div className="flex flex-wrap gap-x-1.5"><dt>{t.editorial}:</dt><dd className="font-semibold text-[#20231d]"><EntryDate value={latestEditorial} locale={locale} /></dd></div>}
            <div className="flex flex-wrap gap-x-1.5"><dt>{t.published}:</dt><dd className="font-semibold text-[#20231d]">{latest ? <EntryDate value={latest} locale={locale} /> : t.unknown}</dd></div>
            <div className="flex flex-wrap gap-x-1.5"><dt>{t.review}:</dt><dd className="font-semibold text-[#20231d]">{review?.fecha ? <EntryDate value={review.fecha} locale={locale} /> : t.unknown}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-x-5 font-sans-tech text-sm font-semibold text-[#273d31]">
            <Link href={`${prefix}/historial`} className="inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">{t.activity}<ArrowRight size={14} aria-hidden="true" /></Link>
            <Link id="metodologia" href={`${prefix}/metodologia`} className="inline-flex min-h-11 items-center gap-1.5 scroll-mt-24 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">{t.method}<ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </div>
      </footer>
    </section>
  );
}
