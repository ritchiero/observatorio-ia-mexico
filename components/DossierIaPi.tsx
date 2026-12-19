import Link from 'next/link';
import type { DossierPiData } from '@/lib/ia-pi-server';
import { getTipoCriterio, urlSjfTesis } from '@/types/casos-ia';
import CitaYCorreccion from '@/components/CitaYCorreccion';
import StatusBadge from '@/components/StatusBadge';
import StatusBadgeEn from '@/components/StatusBadgeEn';
import type { StatusType } from '@/types';

const STATUS_LEG_ES: Record<string, string> = {
  en_comisiones: 'En comisiones',
  turnada: 'Turnada',
  dictaminada: 'Dictaminada',
  aprobada: 'Aprobada',
  publicada: 'Publicada',
  desechada_termino: 'Desechada por término',
  archivada: 'Archivada',
  rechazada: 'Rechazada',
  sin_turno_confirmado: 'Sin turno confirmado',
};

const STATUS_LEG_EN: Record<string, string> = {
  en_comisiones: 'In committee',
  turnada: 'Referred',
  dictaminada: 'Committee ruling issued',
  aprobada: 'Approved',
  publicada: 'Enacted',
  desechada_termino: 'Lapsed at term end',
  archivada: 'Archived',
  rechazada: 'Rejected',
  sin_turno_confirmado: 'Pending referral',
};

const ESTADO_CASO_ES: Record<string, string> = {
  resuelto: 'Resuelto',
  en_proceso: 'En proceso',
  en_revision: 'En revisión',
  apelacion: 'En apelación',
};

const ESTADO_CASO_EN: Record<string, string> = {
  resuelto: 'Resolved',
  en_proceso: 'In progress',
  en_revision: 'Under review',
  apelacion: 'On appeal',
};

export default function DossierIaPi({
  data,
  locale = 'es',
}: {
  data: DossierPiData;
  locale?: 'es' | 'en';
}) {
  const en = locale === 'en';
  const p = en ? '/en' : '';
  const statusLeg = en ? STATUS_LEG_EN : STATUS_LEG_ES;
  const estadoCaso = en ? ESTADO_CASO_EN : ESTADO_CASO_ES;

  const ejes = en
    ? [
        {
          tag: 'Copyright & Human Authorship',
          title: 'AI-generated works before INDAUTOR, TFJA & SCJN',
          body: 'Tracks Mexico’s landmark administrative and judicial rulings on whether works created with generative AI qualify for copyright under the Ley Federal del Derecho de Autor (LFDA), including Avatar Virtual (SCJN) and Rompehielos.',
          href: `${p}/casos-ia?tema=propiedad_intelectual`,
          cta: 'Browse IP cases →',
        },
        {
          tag: 'Voice, Dubbing & Likeness',
          title: 'LFDA reforms and synthetic voice/image bills',
          body: 'Consolidates federal and state legislative proposals modifying the LFDA, labor statutes, and civil protections for dubbing actors, creators, and citizens facing unauthorized cloning of voice or image.',
          href: `${p}/legislacion?tema=propiedad_intelectual`,
          cta: 'Browse IP bills →',
        },
        {
          tag: 'Industrial Property & Public Agencies',
          title: 'AI adoption by IMPI, INDAUTOR and cultural institutions',
          body: 'Monitors concrete public-sector deployments and policy commitments in intellectual property offices (such as IMPI’s Marcanet 2.0) alongside their verifiable execution status.',
          href: `${p}/grafo?q=propiedad+intelectual`,
          cta: 'Explore in interactive graph →',
        },
      ]
    : [
        {
          tag: 'Autoría y derechos de autor',
          title: 'Obras con IA ante INDAUTOR, TFJA y SCJN',
          body: 'Reúne las resoluciones administrativas y judiciales clave sobre si las obras generadas con IA pueden registrarse bajo la Ley Federal del Derecho de Autor (LFDA), incluyendo Avatar Virtual (SCJN) y Rompehielos.',
          href: `${p}/casos-ia?tema=propiedad_intelectual`,
          cta: 'Ver casos de PI →',
        },
        {
          tag: 'Voz, doblaje e imagen sintética',
          title: 'Reformas a la LFDA y protección a creadores',
          body: 'Agrupa iniciativas federales y estatales que reforman la LFDA, normas laborales y civiles para proteger a intérpretes de doblaje, artistas y personas frente a la clonación no autorizada de voz o imagen.',
          href: `${p}/legislacion?tema=propiedad_intelectual`,
          cta: 'Ver iniciativas de PI →',
        },
        {
          tag: 'Propiedad industrial y gestión pública',
          title: 'Adopción de IA en IMPI, INDAUTOR y cultura',
          body: 'Monitorea compromisos y herramientas públicas en organismos de propiedad intelectual (como Marcanet 2.0 del IMPI) con su estatus verificable de implementación.',
          href: `${p}/grafo?q=propiedad+intelectual`,
          cta: 'Explorar en el mapa interactivo →',
        },
      ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-4">
            <Link href={p || '/'} className="hover:text-cyan-700">
              {en ? 'Home' : 'Inicio'}
            </Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">
              {en ? 'AI & Intellectual Property' : 'IA y Propiedad Intelectual'}
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-medium mb-4">
            <span>©️</span>
            <span>{en ? 'Live thematic dossier · Updated from Observatory records' : 'Dossier temático vivo · Alimentado en tiempo real'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4">
            {en
              ? 'AI & Intellectual Property in Mexico'
              : 'IA y Propiedad Intelectual en México'}
          </h1>

          <p className="text-base sm:text-lg text-gray-600 max-w-3xl leading-relaxed">
            {en
              ? 'Cross-pillar view of judicial precedents, legislative initiatives, and public-sector actions at the intersection of artificial intelligence, copyright (LFDA), voice/dubbing rights, and industrial property in Mexico.'
              : 'Cruce vivo de precedentes judiciales, iniciativas legislativas y acciones públicas en la intersección entre inteligencia artificial, derechos de autor (LFDA), voz y doblaje, y propiedad industrial en México.'}
          </p>

          {/* Live KPI counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-8">
            <a
              href="#casos-pi"
              className="bg-gray-50 hover:bg-indigo-50/50 border border-gray-200 hover:border-indigo-300 rounded-xl p-4 transition-colors"
            >
              <div className="text-3xl font-bold text-gray-900 tabular-nums">{data.casos.length}</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                {en ? 'Judicial & admin cases' : 'Casos judiciales y admin.'}
              </div>
            </a>
            <a
              href="#casos-pi"
              className="bg-gray-50 hover:bg-indigo-50/50 border border-gray-200 hover:border-indigo-300 rounded-xl p-4 transition-colors"
            >
              <div className="text-3xl font-bold text-indigo-700 tabular-nums">{data.totalCriterios}</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                {en ? 'Legal criteria & theses' : 'Criterios y tesis'}
              </div>
            </a>
            <a
              href="#legislacion-pi"
              className="bg-gray-50 hover:bg-cyan-50/50 border border-gray-200 hover:border-cyan-300 rounded-xl p-4 transition-colors"
            >
              <div className="text-3xl font-bold text-gray-900 tabular-nums">{data.iniciativas.length}</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                {en ? 'IP & LFDA bills' : 'Iniciativas de PI y LFDA'}
              </div>
            </a>
            <a
              href="#anuncios-pi"
              className="bg-gray-50 hover:bg-emerald-50/50 border border-gray-200 hover:border-emerald-300 rounded-xl p-4 transition-colors"
            >
              <div className="text-3xl font-bold text-gray-900 tabular-nums">{data.anuncios.length}</div>
              <div className="text-xs sm:text-sm text-gray-600 mt-1">
                {en ? 'Public actions (IMPI/PI)' : 'Acciones públicas (IMPI/PI)'}
              </div>
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Three analytical axes */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500 mb-4">
            {en ? 'Key legal axes in Mexico' : 'Ejes jurídicos principales en México'}
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {ejes.map((eje) => (
              <div key={eje.title} className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full mb-3">
                    {eje.tag}
                  </span>
                  <h3 className="text-base font-bold text-gray-900 mb-2 leading-snug">{eje.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{eje.body}</p>
                </div>
                <Link
                  href={eje.href}
                  className="text-sm font-medium text-cyan-700 hover:text-cyan-900 mt-4 inline-block"
                >
                  {eje.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Section 1: Judicial Cases */}
        <section id="casos-pi" className="scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {en ? 'Judicial cases & legal criteria' : 'Casos judiciales y criterios jurídicos'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {en
                  ? 'Resolutions and ongoing proceedings addressing AI authorship, copyright, and IP before Mexican tribunals.'
                  : 'Resoluciones y procedimientos en curso sobre autoría con IA, derechos de autor y propiedad intelectual en México.'}
              </p>
            </div>
            <Link
              href={`${p}/casos-ia?tema=propiedad_intelectual`}
              className="text-sm font-medium text-cyan-700 hover:underline whitespace-nowrap"
            >
              {en ? 'Open in Judicial Cases →' : 'Abrir en Casos IA →'}
            </Link>
          </div>

          {data.casos.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 text-sm text-gray-500">
              {en ? 'No IP cases loaded right now.' : 'No se cargaron casos de propiedad intelectual en este momento.'}
            </div>
          ) : (
            <div className="space-y-3">
              {data.casos.map((caso) => (
                <article
                  key={caso.id}
                  className="bg-white border border-gray-200 hover:border-indigo-300 rounded-xl p-5 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                    {caso.folio && (
                      <span className="font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {caso.folio}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-medium">
                      {estadoCaso[caso.estado] || caso.estado}
                    </span>
                    {caso.tribunalActual && (
                      <span className="text-gray-500">{caso.tribunalActual}</span>
                    )}
                    {caso.expedienteActual && (
                      <span className="font-mono text-gray-500">· {caso.expedienteActual}</span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    <Link href={`${p}/casos-ia/${caso.id}`} className="hover:text-cyan-700">
                      {caso.nombre}
                    </Link>
                  </h3>

                  {caso.resumen && (
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-3">
                      {caso.resumen}
                    </p>
                  )}

                  {caso.criterios.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {caso.criterios.map((crit, idx) => {
                        const meta = getTipoCriterio(crit.tipo);
                        const sjf = urlSjfTesis(crit.registro);
                        return (
                          <span
                            key={`${caso.id}-c-${idx}`}
                            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border ${
                              meta.vinculante === 'obligatoria'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                            }`}
                          >
                            <span>{meta.emoji}</span>
                            <span className="font-semibold">{meta.label}</span>
                            {crit.clave && <span className="font-mono">{crit.clave}</span>}
                            {sjf && (
                              <a
                                href={sjf}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:no-underline ml-1"
                              >
                                SJF {crit.registro} ↗
                              </a>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <Link
                    href={`${p}/casos-ia/${caso.id}`}
                    className="text-sm font-medium text-cyan-700 hover:text-cyan-900"
                  >
                    {en ? 'Read full case file →' : 'Ver expediente completo →'}
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Legislative Bills */}
        <section id="legislacion-pi" className="scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {en ? 'Legislative initiatives (LFDA, voice & IP)' : 'Iniciativas legislativas (LFDA, voz y PI)'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {en
                  ? 'Bills in Congress and state legislatures regulating copyright, voice cloning, dubbing, and AI-generated content.'
                  : 'Iniciativas en el Congreso de la Unión y congresos locales sobre derechos de autor, clonación de voz, doblaje y contenido generado con IA.'}
              </p>
            </div>
            <Link
              href={`${p}/legislacion?tema=propiedad_intelectual`}
              className="text-sm font-medium text-cyan-700 hover:underline whitespace-nowrap"
            >
              {en ? 'Open in Legislation →' : 'Abrir en Legislación →'}
            </Link>
          </div>

          {data.iniciativas.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 text-sm text-gray-500">
              {en ? 'No IP bills loaded right now.' : 'No se cargaron iniciativas de propiedad intelectual en este momento.'}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {data.iniciativas.map((ini) => (
                <article
                  key={ini.id}
                  className="bg-white border border-gray-200 hover:border-cyan-300 rounded-xl p-4 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                      {ini.folio && (
                        <span className="font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {ini.folio}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 font-medium">
                        {statusLeg[ini.status] || ini.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800">
                        {en ? ini.ordenamientoEn : ini.ordenamientoEs}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-gray-900 mb-1.5 leading-snug">
                      <Link href={`${p}/legislacion/${ini.id}`} className="hover:text-cyan-700">
                        {ini.titulo}
                      </Link>
                    </h3>

                    {ini.descripcion && (
                      <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mb-3">
                        {ini.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span className="truncate">
                      {ini.proponente}
                      {ini.partido ? ` (${ini.partido})` : ''}
                      {ini.fecha ? ` · ${ini.fecha}` : ''}
                    </span>
                    <Link
                      href={`${p}/legislacion/${ini.id}`}
                      className="text-cyan-700 hover:underline font-medium shrink-0"
                    >
                      {en ? 'Details →' : 'Ver ficha →'}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Public Announcements */}
        <section id="anuncios-pi" className="scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                {en ? 'Public-sector announcements & tools' : 'Anuncios y herramientas del sector público'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {en
                  ? 'Institutional AI initiatives involving IMPI, INDAUTOR, copyright, or industrial property.'
                  : 'Proyectos y compromisos públicos de IA vinculados con IMPI, INDAUTOR, derechos de autor o propiedad industrial.'}
              </p>
            </div>
            <Link
              href={`${p || '/'}#tracker`}
              className="text-sm font-medium text-cyan-700 hover:underline whitespace-nowrap"
            >
              {en ? 'Open full tracker →' : 'Ver tracker completo →'}
            </Link>
          </div>

          {data.anuncios.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-6 text-sm text-gray-500">
              {en
                ? 'No public announcements currently match IP agencies or keywords.'
                : 'Por ahora no hay anuncios públicos vinculados con organismos de PI.'}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {data.anuncios.map((anu) => (
                <article
                  key={anu.id}
                  className="bg-white border border-gray-200 hover:border-emerald-300 rounded-xl p-4 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
                      {anu.folio && (
                        <span className="font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {anu.folio}
                        </span>
                      )}
                      {en ? (
                        <StatusBadgeEn status={anu.status as StatusType} />
                      ) : (
                        <StatusBadge status={anu.status as StatusType} />
                      )}
                      {anu.fechaAnuncio && <span className="text-gray-400">{anu.fechaAnuncio}</span>}
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-1.5 leading-snug">
                      <Link href={`${p}/anuncio/${anu.id}`} className="hover:text-cyan-700">
                        {anu.titulo}
                      </Link>
                    </h3>
                    {anu.descripcion && (
                      <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mb-3">
                        {anu.descripcion}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span className="truncate">{anu.dependencia}</span>
                    <Link
                      href={`${p}/anuncio/${anu.id}`}
                      className="text-cyan-700 hover:underline font-medium shrink-0"
                    >
                      {en ? 'Open record →' : 'Ver expediente →'}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Cross-navigation & Open Data */}
        <section className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">
            {en ? 'Open Data & Related Views' : 'Datos abiertos y vistas relacionadas'}
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mb-4">
            {en
              ? 'All records in this dossier come directly from the Observatory’s verified collections (CC-BY 4.0).'
              : 'Todos los registros de este dossier provienen en vivo de las colecciones verificadas del Observatorio (CC-BY 4.0).'}
          </p>
          <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
            <Link
              href={`${p}/grafo?q=propiedad+intelectual`}
              className="px-3.5 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 font-medium"
            >
              {en ? 'View IP network in Graph →' : 'Ver red de PI en el Grafo →'}
            </Link>
            <a
              href="/api/export?coleccion=casos&formato=json"
              className="px-3.5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:border-cyan-400 hover:text-cyan-800"
            >
              {en ? 'Cases JSON (CC-BY 4.0)' : 'Casos JSON (CC-BY 4.0)'}
            </a>
            <a
              href="/api/export?coleccion=iniciativas&formato=json"
              className="px-3.5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:border-cyan-400 hover:text-cyan-800"
            >
              {en ? 'Bills JSON (CC-BY 4.0)' : 'Iniciativas JSON (CC-BY 4.0)'}
            </a>
            <a
              href="/rss.xml"
              className="px-3.5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:border-cyan-400 hover:text-cyan-800"
            >
              RSS ↗
            </a>
          </div>
        </section>

        <CitaYCorreccion
          titulo={en ? 'AI & Intellectual Property in Mexico — Thematic Dossier' : 'IA y Propiedad Intelectual en México — Dossier temático'}
          ruta={`${p}/ia-pi`}
          fechaReferencia={data.generatedAt.slice(0, 10)}
          tipoRegistro="informe"
          locale={locale}
        />
      </div>
    </div>
  );
}
