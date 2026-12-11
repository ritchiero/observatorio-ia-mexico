'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { consolidatedRunState, dateOf, selectEntries, validDate, type Actividad, type Entrada, type RegistroPortada } from './novedades-data';
export type { RegistroPortada } from './novedades-data';

type Locale = 'es' | 'en';

const copy = {
  es: {
    latest: 'Qué cambió', subtitle: 'Cambios en leyes, tribunales y gobierno, con sus fuentes.',
    lead: 'En portada', more: 'También en el radar',
    published: 'Última novedad con fecha de registro', review: 'Última revisión automatizada', unknown: 'Sin dato confirmado',
    partial: 'Cobertura parcial', senate: 'Sin sesiones del Senado recuperadas', completed: 'Barrido reportado como completo',
    failed: 'Revisión con fallos', source: 'Consultar fuente', activity: 'Ver bitácora', method: 'Cómo verificamos los datos',
    legislacion: 'Iniciativa', anuncio: 'Gobierno', 'casos-ia': 'Caso judicial', update: 'Actualización registrada', recorded: 'Registrado',
    reading: 'Consultando el registro…', empty: 'No hay novedades disponibles en este momento.',
  },
  en: {
    latest: 'What changed', subtitle: 'Developments in legislation, courts and government, with sources.',
    lead: 'Top story', more: 'Also on the radar',
    published: 'Latest development with a recorded date', review: 'Latest automated source check', unknown: 'Not confirmed',
    partial: 'Partial coverage', senate: 'No Senate sessions retrieved', completed: 'Run reported complete',
    failed: 'Source check reported errors', source: 'View source', activity: 'View activity log', method: 'How we verify the data',
    legislacion: 'Bill', anuncio: 'Government', 'casos-ia': 'Court case', update: 'Update recorded', recorded: 'Recorded',
    reading: 'Checking the register…', empty: 'Recent developments are unavailable right now.',
  },
} as const;

const stages: Record<string, [string, string]> = {
  turnada: ['Turnada a comisión', 'Referred to committee'],
  en_comisiones: ['En comisiones', 'In committee'],
  presentada: ['Presentada', 'Introduced'],
  aprobada: ['Aprobada', 'Passed'],
  publicada: ['Publicada', 'Published'],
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

const leadSummaries: Record<string, [string, string]> = {
  'y5aq4FslHDViHPG8oXiY': [
    'El proyecto reformaría el artículo 73 de la Constitución. No expide una ley de IA.',
    'The bill would amend Article 73 of the Constitution. It would not enact an AI law.',
  ],
};

function EntryDate({ value, locale }: { value: string; locale: Locale }) {
  return <time dateTime={value}>{new Intl.DateTimeFormat(locale === 'es' ? 'es-MX' : 'en-US', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(value))}</time>;
}

function Story({ item, main = false, locale }: { item: Entrada; main?: boolean; locale: Locale }) {
  const t = copy[locale];
  const prefix = locale === 'en' ? '/en' : '';
  const { registro: r, clase, fecha, fuente } = item;
  const index = locale === 'en' ? 1 : 0;
  const title = displayTitles[r.id]?.[index] || r.titulo || r.nombre;
  const statusRaw = r.estatus || r.status || r.estado;
  const status = statusRaw ? stages[statusRaw]?.[index] : undefined;
  const summary = main ? leadSummaries[r.id]?.[index] : undefined;
  const ink = main ? 'text-[#BCE8FD]' : 'text-[#2349A9]';
  const focus = main ? 'focus-visible:outline-[#BCE8FD]' : 'focus-visible:outline-[#2349A9]';
  return (
    <article className={main
      ? 'flex min-w-0 flex-col bg-[#101A30] p-5 text-[#F8FAFE] sm:p-7 lg:p-9'
      : 'min-w-0 py-3.5 sm:py-4'}>
      {main && <p className="mb-5 flex items-center gap-2 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-[#A4DCFF] sm:mb-7">
        <span className="size-1.5 bg-current" aria-hidden="true" />{t.lead}
      </p>}
      <p className={'mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans-tech text-xs leading-relaxed ' + (main ? 'text-[#CCD8EE]' : 'text-[#4D5B70]')}>
        <span className={'font-semibold ' + ink}>{item.actualizacion ? t.update : t[clase]}</span>
        <span aria-hidden="true">·</span>
        <span>{item.fechaDeRegistro && !item.actualizacion ? t.recorded + ' ' : null}<EntryDate value={fecha} locale={locale} /></span>
        {status && <><span aria-hidden="true">·</span><span>{status}</span></>}
      </p>
      <h3 className={main
        ? 'max-w-[27ch] font-serif-display text-[clamp(1.875rem,3.5vw,2.875rem)] font-medium leading-[1.04] tracking-[-0.025em] [overflow-wrap:anywhere] [text-wrap:balance]'
        : 'font-serif-display text-[1.4rem] font-semibold leading-[1.14] tracking-[-0.012em] [overflow-wrap:anywhere] sm:text-[1.55rem]'}>
        <Link href={`${prefix}/${clase}/${encodeURIComponent(r.id)}`} className={`hover:underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 ${focus}`}>
          {title}
        </Link>
      </h3>
      {summary && <p className="mt-4 max-w-[40ch] font-sans-tech text-sm leading-relaxed text-[#CCD8EE] sm:text-base">{summary}</p>}
      {fuente && <div className={main ? 'mt-auto pt-4 sm:pt-5' : 'pt-0.5'}>
        <a href={fuente} className={`inline-flex min-h-11 items-center gap-1.5 font-sans-tech text-sm font-semibold underline decoration-1 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 ${ink} ${focus}`}>
          {t.source}<ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only">: {title}</span>
        </a>
      </div>}
    </article>
  );
}

export default function Novedades({ iniciativas, anuncios, casos, loading, locale = 'es' }: {
  iniciativas: RegistroPortada[]; anuncios: RegistroPortada[]; casos: RegistroPortada[]; loading: boolean; locale?: Locale;
}) {
  const [actividad, setActividad] = useState<Actividad[] | null>(null);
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

  const entries = useMemo(() => selectEntries(actividad || [], { legislacion: iniciativas, anuncio: anuncios, 'casos-ia': casos }), [actividad, anuncios, iniciativas, casos]);
  const [lead, ...rest] = entries;
  const supporting = rest.slice(0, 2);
  const latest = entries.find(e => e.registroNuevo)?.registroNuevo;
  const review = actividad?.find(a => a.tipo?.startsWith('agente_') && /^Corrida consolidada\b/.test(a.descripcion || ''));
  const runState = consolidatedRunState(review);
  const senateGap = runState === 'partial' && actividad?.some(a =>
    validDate(a.fecha) && review?.fecha && dateOf(review.fecha) - dateOf(a.fecha) >= 0 &&
    dateOf(review.fecha) - dateOf(a.fecha) < 3_600_000 &&
    /Agente de legislaci[oó]n con cobertura incompleta/i.test(a.descripcion || '') &&
    /Senado 0 sesi[oó]n/i.test(a.descripcion || ''),
  );
  const state = runState ? t[runState] : null;

  return (
    <section id={anchor} aria-labelledby={`${anchor}-heading`} className="scroll-mt-24 border-y border-[#DFE5EF] bg-[#FDFDFE] px-4 text-[#0B1220] sm:px-6">
      <div className="mx-auto max-w-6xl py-9 sm:py-12 lg:py-14">
        <header className="mb-5 border-b border-[#DFE5EF] pb-4 sm:mb-6 sm:flex sm:items-end sm:justify-between sm:gap-6 sm:pb-5">
          <h2 id={`${anchor}-heading`} className="font-serif-display text-[clamp(2.3rem,5vw,3.75rem)] font-medium leading-[0.95] tracking-[-0.04em]">{t.latest}</h2>
          <p className="mt-2.5 max-w-md font-sans-tech text-sm leading-relaxed text-[#4D5B70] sm:mt-0 sm:text-right">{t.subtitle}</p>
        </header>

        {lead ? (
          <div className={supporting.length ? 'grid gap-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] md:gap-8 lg:gap-10' : 'grid'}>
            <Story item={lead} main locale={locale} />
            {supporting.length > 0 && <div className="min-w-0">
              <p className="border-b border-[#DFE5EF] pb-2 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-[#4D5B70]">{t.more}</p>
              <ol className="divide-y divide-[#DFE5EF]">{supporting.map(item =>
                <li key={`${item.clase}/${item.registro.id}`}><Story item={item} locale={locale} /></li>,
              )}</ol>
            </div>}
          </div>
        ) : <p role="status" className="border-b border-[#DFE5EF] py-5 font-sans-tech text-sm text-[#4D5B70]">{loading || actividad === null ? t.reading : t.empty}</p>}

        <footer className="mt-5 border-t border-[#DFE5EF] pt-3 sm:mt-6 sm:pt-4">
          {state && <p className={`flex flex-wrap items-baseline gap-x-2 font-sans-tech text-xs leading-relaxed ${runState === 'completed' ? 'text-[#405467]' : 'text-[#765114]'}`}>
            <span className="font-semibold">{state}</span>{senateGap && <><span aria-hidden="true">·</span><span>{t.senate}</span></>}
          </p>}
          <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-sans-tech text-xs leading-relaxed text-[#4D5B70]">
            <div className="flex flex-wrap gap-x-1.5"><dt>{t.published}:</dt><dd className="font-semibold text-[#0B1220]">{latest ? <EntryDate value={latest} locale={locale} /> : t.unknown}</dd></div>
            <div className="flex flex-wrap gap-x-1.5"><dt>{t.review}:</dt><dd className="font-semibold text-[#0B1220]">{review?.fecha ? <EntryDate value={review.fecha} locale={locale} /> : t.unknown}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-x-5 font-sans-tech text-sm font-semibold text-[#2349A9]">
            <Link href={`${prefix}/actividad`} className="inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">{t.activity}<ArrowRight size={14} aria-hidden="true" /></Link>
            <Link id="metodologia" href={`${prefix}/metodologia`} className="inline-flex min-h-11 items-center gap-1.5 scroll-mt-24 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">{t.method}<ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </footer>
      </div>
    </section>
  );
}
