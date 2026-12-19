import Link from 'next/link';
import { archivoArt } from '@/lib/hemeroteca-art';
import { toItem, toItemEn, type FichaHemeroteca } from '@/lib/hemeroteca';
import CitaYCorreccion from '@/components/CitaYCorreccion';

export default function HemerotecaSourceRecord({ ficha, locale }: { ficha: FichaHemeroteca; locale: 'es' | 'en' }) {
  const en = locale === 'en';
  const item = en ? toItemEn(ficha) : toItem(ficha);
  const legislacionHref = ficha.coleccion === 'legislacion' ? `${en ? '/en' : ''}/legislacion/${ficha.id}` : null;
  const pdfOficial = item.urlPDF && item.urlPDF !== item.copiaRespaldo ? item.urlPDF : undefined;

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
        <Link href={en ? '/en/hemeroteca' : '/hemeroteca'} className="text-teal-950 underline underline-offset-4">
          {en ? '← Back to the archive' : '← Volver a la hemeroteca'}
        </Link>
        {legislacionHref && (
          <Link href={legislacionHref} className="text-cyan-800 font-medium underline underline-offset-4">
            {en ? 'Open full legislative tracker file →' : 'Abrir expediente legislativo y trámite →'}
          </Link>
        )}
      </div>

      <article className="relative isolate overflow-hidden rounded-[2rem] border border-stone-200 bg-[#f8f6ee] p-7 sm:p-12">
        {item.arte && (
          <div
            className="absolute inset-y-0 right-0 -z-10 hidden w-2/5 bg-cover bg-center opacity-25 sm:block"
            style={{ backgroundImage: `linear-gradient(90deg,#f8f6ee,transparent),url(${archivoArt(ficha)})` }}
            aria-hidden="true"
          />
        )}
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-teal-900">
          {en ? 'Source record' : 'Ficha de fuente'}
        </p>
        <h1 className="max-w-3xl font-serif-display text-3xl leading-tight text-slate-950 sm:text-5xl">
          {ficha.titulo}
        </h1>
        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-4 text-sm text-slate-800">
          {[
            [item.fechaEtiqueta || (en ? 'Date' : 'Fecha'), item.fechaLegible],
            [en ? 'Body' : 'Órgano', item.organoLabel],
            [en ? 'Sponsor' : 'Proponente', item.proponente],
            [en ? 'Recorded status' : 'Estado registrado', item.estatusFuenteLabel],
            [en ? 'Tracking' : 'Seguimiento', item.vigenciaLabel],
          ]
            .filter(([, value]) => Boolean(value))
            .map(([label, value]) => (
              <div key={label}>
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
        </dl>

        {item.resumen && (
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-800">{item.resumen}</p>
        )}

        <p className="mt-4 max-w-2xl text-xs text-slate-600">
          {en
            ? 'This record links to the available official documentation and legislative file. An in-depth editorial analysis has not yet been published.'
            : 'Esta ficha enlaza a la documentación oficial y al expediente legislativo disponible. Aún no cuenta con análisis editorial extenso publicado.'}
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold text-teal-950">
          {legislacionHref && (
            <Link
              href={legislacionHref}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-900 px-4 py-2 text-white hover:bg-teal-800 transition-colors"
            >
              {en ? 'View legislative file & timeline →' : 'Ver expediente y línea de trámite →'}
            </Link>
          )}
          {item.urlGaceta && (
            <a
              href={item.urlGaceta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-teal-900/20 bg-white px-4 py-2 hover:bg-teal-50 transition-colors"
            >
              {en ? 'Open official source ↗' : 'Abrir fuente oficial ↗'}
            </a>
          )}
          {pdfOficial && (
            <a
              href={pdfOficial}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-teal-900/20 bg-white px-4 py-2 hover:bg-teal-50 transition-colors"
            >
              {en ? 'Official PDF ↗' : 'PDF oficial ↗'}
            </a>
          )}
          {item.copiaRespaldo && (
            <a
              href={item.copiaRespaldo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-lg border border-teal-900/20 bg-white px-4 py-2 hover:bg-teal-50 transition-colors"
            >
              {en ? 'Preserved PDF copy ↗' : 'Copia de respaldo (PDF) ↗'}
            </a>
          )}
        </div>
      </article>

      <CitaYCorreccion
        titulo={ficha.titulo}
        ruta={`${en ? '/en' : ''}/hemeroteca/${ficha.slug}`}
        fechaReferencia={ficha.fecha}
        tipoRegistro="hemeroteca"
        locale={locale}
      />
    </main>
  );
}
