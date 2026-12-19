import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Download, ExternalLink, Landmark } from 'lucide-react';
import type { ItemHemeroteca, Tono } from '@/lib/hemeroteca';
import styles from './hemeroteca-result-card.module.css';

const tonal: Record<Tono, string> = {
  green: '#377449', blue: '#1c6663', amber: '#85541a',
  red: '#9a3550', violet: '#724b82', slate: '#536175',
};

export default function HemerotecaResultCard({ item, locale }: { item: ItemHemeroteca; locale: 'es' | 'en' }) {
  const en = locale === 'en';
  const href = (en ? '/en' : '') + (item.destino ?? `/hemeroteca/${item.slug}`);
  const legislacionHref = item.coleccion === 'legislacion' ? `${en ? '/en' : ''}/legislacion/${item.id}` : null;
  const kind = item.coleccion === 'casos'
    ? (en ? 'Court record' : 'Registro judicial')
    : item.coleccion === 'anuncios'
    ? (en ? 'Public announcement' : 'Anuncio público')
    : item.analisisSustantivo
    ? (en ? 'Editorial analysis' : 'Ficha analizada')
    : item.analizada
    ? (en ? 'Documentary brief' : 'Resumen documental')
    : (en ? 'Source record' : 'Ficha de fuente');

  const pdfOficial = item.urlPDF && item.urlPDF !== item.copiaRespaldo ? item.urlPDF : undefined;

  return (
    <article className={styles.card} data-archive-result={item.slug} data-no-art={!item.arte || undefined}>
      <div className={styles.copy}>
        <div className={styles.meta}>
          <span>{item.organoLabel}</span>
          <span>
            {item.fechaEtiqueta ? `${item.fechaEtiqueta}: ` : item.coleccion === 'casos' ? (en ? 'Indexed: ' : 'Registro: ') : ''}
            {item.fechaLegible || item.anio || (en ? 'No date' : 'Sin fecha')}
          </span>
          {item.numero != null && <span>#{item.numero}</span>}
          {item.vigenciaLabel && <span style={{ color: tonal[item.vigenciaTono] }}>{item.vigenciaLabel}</span>}
        </div>
        <h3 className={styles.title}><Link href={href} prefetch={false}>{item.titulo}</Link></h3>
        {item.resumen && <p className={styles.summary}>{item.resumen}</p>}
        <p className={styles.category}>
          <span>{kind}</span><span>{item.materia}</span>
          {item.coleccion === 'legislacion' && <span>{item.tipoLabel}</span>}
          {item.estatusFuenteLabel && <span>{item.estatusFuenteLabel}</span>}
        </p>
        <div className={styles.actions}>
          <Link href={href} prefetch={false} className={styles.mainAction}>
            {en ? 'View record' : 'Ver ficha'}<ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {legislacionHref && (
            <Link href={legislacionHref} prefetch={false}>
              <Landmark size={13} aria-hidden="true" />{en ? 'Legislative file' : 'Trámite legislativo'}
            </Link>
          )}
          {item.urlGaceta && (
            <a href={item.urlGaceta} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={13} aria-hidden="true" />{item.analizada ? (en ? 'Official source' : 'Fuente oficial') : (en ? 'Source' : 'Fuente')}
            </a>
          )}
          {pdfOficial && (
            <a href={pdfOficial} target="_blank" rel="noopener noreferrer">
              <Download size={13} aria-hidden="true" />{en ? 'Official PDF' : 'PDF oficial'}
            </a>
          )}
          {item.copiaRespaldo && (
            <a href={item.copiaRespaldo} target="_blank" rel="noopener noreferrer">
              <Download size={13} aria-hidden="true" />{pdfOficial ? (en ? 'Preserved PDF' : 'Copia PDF') : 'PDF'}
            </a>
          )}
        </div>
      </div>
      {item.arte && <div className={styles.art} aria-hidden="true">
        <Image src={item.arte} alt="" fill sizes="(max-width: 620px) 92vw, (max-width: 1040px) 39vw, 390px" />
      </div>}
    </article>
  );
}
