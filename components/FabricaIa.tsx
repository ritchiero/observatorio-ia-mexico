import type { Metadata } from 'next';
import Link from 'next/link';
import { fabricaAnuncioId, fabricaDate, fabricaPath, fabricaProjects, fabricaSources, stages, type FabricaProject } from '@/data/fabrica-ia';

type Lang = 'es' | 'en';
const labels = {
  es: {
    title: 'Fábrica de IA',
    eyebrow: 'EJECUTIVO · MONITOREO DE IMPLEMENTACIÓN',
    description: 'Del anuncio a la implementación. Seguimos por separado los proyectos públicos de inteligencia artificial vinculados con la Fábrica de IA de la ATDT y sus colaboraciones.',
    projects: 'Proyectos documentados',
    stage: 'Etapa según la evidencia',
    index: 'Portafolio de proyectos',
    review: 'Último cotejo documental',
    method: 'Cómo leemos las etapas',
    note: 'Operación reportada = la autoridad afirma que el sistema está en servicio. Desarrollo reportado = hay evidencia institucional de la construcción de una solución, pero no de operación. Despliegue no acreditado = la fuente describe una propuesta o herramienta sin confirmar su uso. Ninguna etiqueta certifica funcionamiento ni efectividad.',
    scope: 'El portafolio es una selección inicial de proyectos identificados en fuentes oficiales, no un inventario exhaustivo. No se atribuyen a la Fábrica de IA las métricas globales de la Fábrica de Software.',
    official: 'Fuentes oficiales',
    details: 'Ver ficha',
    parent: 'Ver anuncio matriz',
    back: 'Todos los proyectos',
    team: 'Equipo de desarrollo',
    institution: 'Dependencia o servicio',
    purpose: 'Qué hace el proyecto',
    technology: 'Tecnología reportada',
    boundary: 'Qué no demuestra',
    evidence: 'Evidencia disponible',
    monitor: 'Qué falta por verificar',
    metrics: 'Indicadores publicados',
    noMetrics: 'No se localizaron métricas específicas verificables en las fuentes consultadas. No equivale a cero ni a fracaso.',
    chronology: 'Hitos documentados',
    service: 'Visitar servicio',
    undated: 'Sin fecha de publicación cotejada',
    gap: 'El acceso y rendimiento de los sistemas no se presume a partir de los comunicados. Seguimiento con evidencia fechada; las métricas son reportadas por sus fuentes.',
    related: 'Otros proyectos',
  },
  en: {
    title: 'AI Factory',
    eyebrow: 'EXECUTIVE · IMPLEMENTATION MONITORING',
    description: 'From announcement to implementation. We track individual public AI projects linked to ATDT’s AI Factory and its partnerships.',
    projects: 'Documented projects',
    stage: 'Evidence-based stage',
    index: 'Project portfolio',
    review: 'Last documentary review',
    method: 'How to read the stages',
    note: 'Reported operation = authorities state that the system is in service. Reported development = there is institutional evidence of a solution being built, but not of operation. Deployment not established = a source describes a proposed tool without confirming its use. No label certifies functionality or effectiveness.',
    scope: 'This portfolio is an initial selection identified in official sources, not an exhaustive inventory. Software Factory-wide figures are not attributed to the AI Factory.',
    official: 'Official sources',
    details: 'View project',
    parent: 'View parent announcement',
    back: 'All projects',
    team: 'Development team',
    institution: 'Organisation or service',
    purpose: 'What the project does',
    technology: 'Reported technology',
    boundary: 'What this does not establish',
    evidence: 'Available evidence',
    monitor: 'What remains to verify',
    metrics: 'Published indicators',
    noMetrics: 'No specific verifiable metrics were found in the reviewed sources. This does not imply zero results or failure.',
    chronology: 'Documented milestones',
    service: 'Visit service',
    undated: 'Publication date not established',
    gap: 'Access and system performance are not inferred from announcements. Tracking is based on dated evidence; metrics are reported by their sources.',
    related: 'Other projects',
  },
} as const;

const accent = 'text-cyan-800 hover:text-cyan-950 underline underline-offset-4 decoration-cyan-300';
const wrap = 'mx-auto max-w-7xl px-5 sm:px-8 lg:px-12';
const kicker = 'font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500';

function Stage({ project, lang }: {project: FabricaProject; lang: Lang}) {
  const tone = project.stage === 'operacion-reportada' ? 'bg-teal-50 text-teal-900 border-teal-200' : project.stage === 'desarrollo-reportado' ? 'bg-blue-50 text-blue-900 border-blue-200' : 'bg-amber-50 text-amber-900 border-amber-200';
  return <span className={'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ' + tone}>
    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{stages[project.stage][lang]}
  </span>;
}

export function fabricaMetadata(lang: Lang, project?: FabricaProject): Metadata {
  const t = labels[lang];
  const title = project ? project.title[lang] + ' · ' + t.title : t.title;
  const description = project?.summary[lang] || t.description;
  const canonical = fabricaPath(lang, project?.slug);
  return {
    title, description,
    alternates: { canonical, languages: { es: fabricaPath('es', project?.slug), en: fabricaPath('en', project?.slug) } },
    openGraph: { title, description, url: canonical, locale: lang === 'es' ? 'es_MX' : 'en_US' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

function ParentLink({ lang }: {lang: Lang}) {
  return <Link className={accent} href={`${lang === 'en' ? '/en' : ''}/anuncio/${fabricaAnuncioId}`}>{labels[lang].parent} ↗</Link>;
}

export function FabricaIndex({ lang }: {lang: Lang}) {
  const t = labels[lang];
  const lastReview = fabricaProjects.map(p => p.reviewedAt).sort().at(-1)!;
  return <div className="bg-[#faf9f6] text-slate-950 min-h-screen">
    <div className="border-b border-slate-200 bg-[#f3f6f6]">
      <div className={wrap + ' py-12 sm:py-20'}>
        <p className={kicker + ' !text-cyan-900'}>{t.eyebrow}</p>
        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <h1 className="font-serif-display text-6xl leading-[0.9] tracking-tight sm:text-8xl">{t.title}<span className="text-cyan-800">.</span></h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">{t.description}</p>
          </div>
          <div className="border-l-2 border-cyan-800 pl-6">
            <p className="font-serif-display text-7xl leading-none tabular-nums text-cyan-950">{fabricaProjects.length}</p>
            <p className="mt-1 font-semibold">{t.projects}</p>
            <p className="mt-5 text-sm text-slate-600">{t.review}: <time dateTime={lastReview}>{fabricaDate(lastReview, lang)}</time></p>
            <p className="mt-2 text-sm"><ParentLink lang={lang} /></p>
          </div>
        </div>
      </div>
    </div>
    <div className={wrap + ' py-10 sm:py-14'}>
      <section aria-labelledby="portfolio">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="portfolio" className="font-serif-display text-4xl font-semibold">{t.index}</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            {Object.entries(stages).map(([key, label]) => <li key={key} className="flex gap-2 items-baseline">
              <span className="font-mono text-lg text-slate-900">{fabricaProjects.filter(p => p.stage === key).length}</span>{label[lang]}
            </li>)}
          </ul>
        </div>
        <ol className="mt-6 border-y border-slate-300 divide-y divide-slate-200">
          {fabricaProjects.map((p, i) => <li key={p.slug}>
            <Link className="group grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-cyan-800 sm:grid-cols-[3rem_minmax(0,1fr)_224px] sm:items-center sm:px-3 lg:grid-cols-[3rem_minmax(0,1fr)_260px]" href={fabricaPath(lang, p.slug)}>
              <span className="font-mono text-sm text-slate-400 self-start pt-2">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p className={kicker}>{p.sector[lang]} · {p.institution[lang]}</p>
                <h3 className="mt-1 font-serif-display text-3xl font-bold leading-none group-hover:text-cyan-800 sm:text-4xl">{p.title[lang]}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">{p.summary[lang]}</p>
              </div>
              <div className="col-start-2 sm:col-start-3 sm:text-right space-y-3">
                <Stage project={p} lang={lang} />
                <p className="text-sm font-semibold text-cyan-800">{t.details} <span aria-hidden="true">↗</span></p>
              </div>
            </Link>
          </li>)}
        </ol>
      </section>
      <section className="mt-10 grid gap-4 border-b border-slate-300 pb-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="font-serif-display text-3xl font-semibold">{t.method}</h2>
        <div className="space-y-4 text-sm leading-7 text-slate-600"><p>{t.note}</p><p>{t.scope}</p><p><a className={accent} href={fabricaSources.diciembre.url}>{t.official} ↗</a></p></div>
      </section>
    </div>
  </div>;
}

export function FabricaDetail({ project: p, lang }: {project: FabricaProject; lang: Lang}) {
  const t = labels[lang];
  const sourceIds = [...new Set([...p.milestones.map(m => m.source), ...p.metrics.map(m => m.source)])];
  return <div className="bg-[#faf9f6] text-slate-950 min-h-screen">
    <div className="border-b border-slate-200 bg-[#f3f6f6]">
      <div className={wrap + ' py-10 sm:py-16'}>
        <Link href={fabricaPath(lang)} className={'text-sm font-semibold ' + accent}>← {t.back}</Link>
        <p className={kicker + ' mt-10 !text-cyan-900'}>{t.eyebrow} · {p.sector[lang]}</p>
        <h1 className="font-serif-display text-5xl sm:text-7xl leading-[0.95] mt-4 max-w-5xl tracking-tight font-semibold">{p.title[lang]}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed sm:text-xl text-slate-600">{p.summary[lang]}</p>
        <div className="mt-7 flex flex-wrap items-center gap-4"><Stage project={p} lang={lang} /><span className="text-sm text-slate-600">{t.review}: <time dateTime={p.reviewedAt}>{fabricaDate(p.reviewedAt, lang)}</time></span></div>
      </div>
    </div>
    <div className={wrap + ' py-10 sm:py-14 grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}>
      <article className="min-w-0">
        <section className="space-y-8">
          <div>
            <h2 className="font-serif-display text-4xl font-semibold">{t.evidence}</h2>
            <p className="mt-4 text-base leading-7 text-slate-700">{p.evidence[lang]}</p>
          </div>
          <div className="border-l-2 border-cyan-800 pl-5">
            <h2 className="font-bold text-sm uppercase tracking-wide text-cyan-900">{t.boundary}</h2>
            <p className="mt-2 leading-7 text-slate-700">{p.boundary[lang]}</p>
          </div>
        </section>
        <section className="mt-12 border-t border-slate-300 pt-8">
          <h2 className="font-serif-display text-4xl font-semibold">{t.chronology}</h2>
          <ol className="mt-6">
            {p.milestones.map(m => {
              const source = fabricaSources[m.source];
              return <li className="grid gap-2 border-l-2 border-slate-300 pl-5 pb-7 relative" key={m.source}>
                <span className="absolute left-[-6px] top-1.5 size-2.5 rounded-full bg-cyan-800" aria-hidden="true" />
                <p className={kicker}>{source.fecha ? <time dateTime={source.fecha}>{fabricaDate(source.fecha, lang)}</time> : t.undated}</p>
                <p className="font-medium leading-7">{m.text[lang]}</p>
                <a className={'text-sm ' + accent} href={source.url}>{source.title[lang]} ↗</a>
              </li>;
            })}
          </ol>
        </section>
        <section className="mt-6 border-y border-slate-300 py-8">
          <h2 className="font-serif-display text-4xl font-semibold">{t.monitor}</h2>
          <p className="mt-4 text-slate-700 leading-7">{p.monitor[lang]}</p>
        </section>
        <section className="mt-9">
          <h2 className="font-serif-display text-3xl font-semibold">{t.official}</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {sourceIds.map(id => <li key={id}><a className={accent} href={fabricaSources[id].url}>{fabricaSources[id].title[lang]} ↗</a></li>)}
          </ul>
        </section>
      </article>
      <aside className="space-y-9">
        <section className="border-y border-slate-300 py-6">
          <dl className="space-y-6 text-sm">
            <div><dt className={kicker}>{t.institution}</dt><dd className="mt-1 font-semibold leading-relaxed">{p.institution[lang]}</dd></div>
            <div><dt className={kicker}>{t.team}</dt><dd className="mt-1 leading-relaxed">{p.team[lang]}</dd></div>
            <div><dt className={kicker}>{t.technology}</dt><dd className="mt-1 leading-relaxed">{p.technology[lang]}</dd></div>
          </dl>
          {p.service && <a className={'inline-block mt-5 text-sm ' + accent} href={p.service}>{t.service} ↗</a>}
        </section>
        <section className="bg-[#edf3f3] p-6">
          <h2 className="font-serif-display text-3xl font-semibold">{t.metrics}</h2>
          {p.metrics.length ? p.metrics.map(metric => <div className="mt-5" key={metric.source}>
            <p className="font-serif-display text-5xl text-cyan-950 leading-none">{metric.value[lang]}</p>
            <p className="mt-1 text-sm font-semibold">{metric.label[lang]}</p>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">{metric.scope[lang]}</p>
            <a className={'inline-block text-xs mt-3 ' + accent} href={fabricaSources[metric.source].url}>{fabricaSources[metric.source].title[lang]} ↗</a>
          </div>) : <p className="mt-3 text-sm leading-6 text-slate-600">{t.noMetrics}</p>}
        </section>
        <section>
          <h2 className="font-serif-display text-3xl font-semibold">{t.related}</h2>
          <ul className="mt-3 border-t border-slate-200 divide-y divide-slate-200">
            {fabricaProjects.filter(item => item.slug !== p.slug).map(item => <li key={item.slug}><Link className="block py-3 text-sm text-slate-700 hover:text-cyan-800 hover:underline" href={fabricaPath(lang,item.slug)}>{item.title[lang]} ↗</Link></li>)}
          </ul>
          <p className="mt-5 text-sm"><ParentLink lang={lang} /></p>
        </section>
      </aside>
      <p className="lg:col-span-2 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-600">{t.gap}</p>
    </div>
  </div>;
}
