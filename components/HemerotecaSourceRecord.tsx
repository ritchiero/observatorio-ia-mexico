import Link from 'next/link';
import { archivoArt } from '@/lib/hemeroteca-art';
import { toItem, toItemEn, type FichaHemeroteca } from '@/lib/hemeroteca';

export default function HemerotecaSourceRecord({ ficha, locale }: { ficha: FichaHemeroteca; locale: 'es' | 'en' }) {
  const en = locale === 'en';
  const item = en ? toItemEn(ficha) : toItem(ficha);
  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6">
      <Link href={en ? '/en/hemeroteca' : '/hemeroteca'} className="mb-6 inline-block text-sm text-teal-950 underline underline-offset-4">
        {en ? 'Back to the archive' : 'Volver a la hemeroteca'}
      </Link>
      <article className="relative isolate overflow-hidden rounded-[2rem] border border-stone-200 bg-[#f8f6ee] p-7 sm:p-12">
        {item.arte && <div className="absolute inset-y-0 right-0 -z-10 hidden w-2/5 bg-cover bg-center opacity-25 sm:block"
          style={{ backgroundImage: `linear-gradient(90deg,#f8f6ee,transparent),url(${archivoArt(ficha)})` }} aria-hidden="true" />}
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-teal-900">{en ? 'Source record' : 'Ficha de fuente'}</p>
        <h1 className="max-w-3xl font-serif-display text-4xl leading-tight text-slate-950 sm:text-6xl">{ficha.titulo}</h1>
        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-4 text-sm text-slate-800">
          {[
            [en ? 'Date' : 'Fecha', item.fechaLegible],
            [en ? 'Body' : 'Órgano', item.organoLabel],
            [en ? 'Sponsor' : 'Proponente', item.proponente],
            [en ? 'Recorded status' : 'Estado registrado', item.estatusFuenteLabel],
          ].filter(([, value]) => Boolean(value)).map(([label, value]) => (
            <div key={label}><dt className="text-slate-600">{label}</dt><dd className="font-medium">{value}</dd></div>
          ))}
        </dl>
        <p className="mt-6 max-w-xl text-sm text-slate-700">{en
          ? 'This record links to the available documentation. The Observatory has not published an analysis of this record.'
          : 'Esta ficha enlaza a la documentación disponible. El Observatorio aún no ha publicado un análisis de este registro.'}</p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold text-teal-950">
          {item.urlGaceta && <a href={item.urlGaceta} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{en ? 'Open source ↗' : 'Abrir fuente ↗'}</a>}
          {item.copiaRespaldo && <a href={item.copiaRespaldo} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{en ? 'Open PDF copy ↗' : 'Abrir copia en PDF ↗'}</a>}
        </div>
      </article>
    </main>
  );
}
