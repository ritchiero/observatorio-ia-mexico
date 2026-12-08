'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { consolidatedRunState, dateOf, selectEntries, validDate, type Actividad, type Entrada, type RegistroPortada } from './novedades-data';
export type { RegistroPortada } from './novedades-data';

type Locale = 'es' | 'en';

const copy = {
  es: {
    latest: 'Qué cambió', subtitle: 'Novedades legislativas, judiciales y de gobierno, con su fuente.',
    published: 'Última novedad con fecha de registro', review: 'Última revisión automatizada', unknown: 'Sin dato confirmado',
    partial: 'Cobertura parcial', senate: 'Sin sesiones del Senado recuperadas', completed: 'Barrido reportado como completo',
    failed: 'Revisión con fallos', source: 'Consultar fuente', activity: 'Ver bitácora', method: 'Cómo verificamos los datos',
    legislacion: 'Iniciativa', anuncio: 'Gobierno', 'casos-ia': 'Caso judicial', update: 'Actualización registrada', recorded: 'Registrado',
    reading: 'Consultando el registro…', empty: 'No hay novedades disponibles en este momento.',
  },
  en: {
    latest: 'What changed', subtitle: 'New developments in legislation, courts and government, with sources.',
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

const displayTitles: Record<string, [string, string]> = {
  'sil-senado-5199770': ['Proponen que la UAM investigue inteligencia artificial', 'Senate proposal would add AI research to UAM’s remit'],
  'LaBR3rQ7RbR0N5ZPsI8Y': ['Proponen una ley federal para el desarrollo y la regulación de la IA', 'Proposal for a federal AI development and regulation law'],
  'cLkaW8r3HsSoN6GHB3DE': ['Proponen proteger la función docente frente a la IA', 'Bill would protect the role of teachers as AI is adopted'],
  'I2nHjVZcLjoFed67k5MA': ['SECIHTI y ATDT avanzan en la articulación del clúster de cómputo e IA', 'SECIHTI and ATDT move forward on a computing and AI consortium'],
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
  return (
    <article className="min-w-0 py-5 sm:py-6 lg:py-7">
      <p className="mb-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs leading-relaxed text-[#515E74]">
        <span className="font-semibold text-[#2855E0]">{item.actualizacion ? t.update : t[clase]}</span>
        <span>{item.fechaDeRegistro && !item.actualizacion ? t.recorded + ' ' : null}<EntryDate value={fecha} locale={locale} /></span>
        {status && <span>{status}</span>}
      </p>
      <h3 className={main
        ? 'font-serif-display text-[clamp(1.85rem,4.2vw,3.45rem)] font-medium leading-[1.05] tracking-[-0.035em] break-words'
        : 'font-sans-tech text-lg font-semibold leading-snug break-words sm:text-xl'}>
        <Link href={`${prefix}/${clase}/${encodeURIComponent(r.id)}`} className="hover:underline decoration-[#2855E0] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2855E0]">
          {title}
          <ArrowUpRight className="ml-2 inline text-[#2855E0]" size={main ? 24 : 16} aria-hidden="true" />
        </Link>
      </h3>
      {fuente && <a href={fuente} className="mt-2 inline-flex min-h-11 items-center font-sans-tech text-sm font-semibold text-[#2855E0] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2855E0]">{t.source}<span className="sr-only">: {title}</span></a>}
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
    <section id={anchor} aria-labelledby={`${anchor}-heading`} className="scroll-mt-24 border-y border-[#DCE3F0] bg-[#F8FAFE] px-4 text-[#0B1220] sm:px-6">
      <div className="mx-auto max-w-6xl py-10 sm:py-14 lg:py-16">
        <header className="grid gap-4 pb-5 sm:pb-7 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
          <div>
            <h2 id={`${anchor}-heading`} className="font-serif-display text-[clamp(2.4rem,6vw,4.375rem)] font-medium leading-none tracking-[-0.045em]">{t.latest}</h2>
            <p className="mt-3 font-sans-tech text-sm leading-relaxed text-[#47536A] sm:text-base">{t.subtitle}</p>
          </div>
          <dl className="grid min-w-0 gap-2 self-end font-sans-tech text-xs leading-relaxed text-[#515E74] sm:text-sm">
            <div className="flex flex-wrap gap-x-2"><dt>{t.published}:</dt><dd className="font-semibold text-[#0B1220]">{latest ? <EntryDate value={latest} locale={locale} /> : t.unknown}</dd></div>
            <div className="flex flex-wrap gap-x-2"><dt>{t.review}:</dt><dd className="font-semibold text-[#0B1220]">{review?.fecha ? <EntryDate value={review.fecha} locale={locale} /> : t.unknown}</dd></div>
            {state && <div className="text-[#6D4D12]"><dt className="sr-only">{t.review}</dt><dd>{state}{senateGap && ` · ${t.senate}`}</dd></div>}
          </dl>
        </header>

        {lead ? (
          <div className="grid border-y border-[#CED6E6] lg:grid-cols-[1.4fr_1fr] lg:gap-12">
            <Story item={lead} main locale={locale} />
            {supporting.length > 0 && <ol className="border-t border-[#CED6E6] divide-y divide-[#CED6E6] lg:border-t-0 lg:border-l lg:pl-8">{supporting.map(item =>
              <li key={`${item.clase}/${item.registro.id}`}><Story item={item} locale={locale} /></li>,
            )}</ol>}
          </div>
        ) : <p role="status" className="border-y border-[#CED6E6] py-5 font-sans-tech text-sm text-[#515E74]">{loading || actividad === null ? t.reading : t.empty}</p>}
        <footer className="mt-3 flex flex-wrap gap-x-5 font-sans-tech text-sm font-semibold text-[#2855E0]">
          <Link href={`${prefix}/actividad`} className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4">{t.activity}<ArrowRight size={14} aria-hidden="true" /></Link>
          <Link id="metodologia" href={`${prefix}/metodologia`} className="inline-flex min-h-11 items-center gap-2 scroll-mt-24 underline underline-offset-4">{t.method}<ArrowRight size={14} aria-hidden="true" /></Link>
        </footer>
      </div>
    </section>
  );
}
