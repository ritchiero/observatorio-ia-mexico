import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { precedentArt, precedentTitle } from '@/lib/precedent-art';
import styles from './precedent-cards.module.css';

export interface PrecedentCardRecord {
  id: string;
  nombre: string;
  resumen: string;
  temaIA: string;
  estado?: string;
  criterio?: { tiene?: boolean; rubro?: string };
  criterios?: Array<{ tiene?: boolean }>;
}

const text = {
  es: { criterion: 'Con criterio', resolved: 'Resuelto', pending: 'En proceso', open: 'Ver caso completo' },
  en: { criterion: 'Legal standard', resolved: 'Resolved', pending: 'In progress', open: 'View full case' },
} as const;

export function PrecedentArtwork({ id }: { id: string }) {
  const artwork = precedentArt(id);
  return (
    <span className={styles.art} aria-hidden="true" data-motif={artwork}>
      <Image
        src={`/precedentes/${artwork}.webp`}
        alt=""
        fill
        unoptimized
        loading="lazy"
      />
    </span>
  );
}

export default function PrecedentCards({ cases, loading, locale }: {
  cases: PrecedentCardRecord[];
  loading: boolean;
  locale: 'es' | 'en';
}) {
  if (loading) {
    return <div className={styles.grid} aria-busy="true">{[0, 1, 2].map((i) => <span key={i} className={styles.placeholder} aria-hidden="true" />)}</div>;
  }
  const labels = text[locale];
  return (
    <div className={styles.grid} data-precedent-cards>
      {cases.map((record) => {
        const state = record.criterio?.tiene || record.criterios?.length
          ? 'criterion' : record.estado === 'resuelto' ? 'resolved' : 'pending';
        return (
          <Link className={styles.card} href={`${locale === 'en' ? '/en' : ''}/casos-ia/${record.id}`} key={record.id}>
            <div className={styles.copy}>
              <span className={styles.status} data-state={state}>{labels[state]}</span>
              <h3 title={record.nombre}>{precedentTitle(record.id, locale, record.nombre)}</h3>
              <p>{record.resumen}</p>
              <span className={styles.action}>{labels.open}<ArrowUpRight size={15} aria-hidden="true" /></span>
            </div>
            <PrecedentArtwork id={record.id} />
          </Link>
        );
      })}
    </div>
  );
}

export function PrecedentCatalogueCard({ record, locale, expanded, onToggle, classification }: {
  record: PrecedentCardRecord & { folio?: string; expedienteActual?: string };
  locale: 'es' | 'en';
  expanded: boolean;
  onToggle: () => void;
  classification?: string;
}) {
  const title = precedentTitle(record.id, locale, record.nombre);
  const labels = text[locale];
  const isEnglish = locale === 'en';
  const state = record.estado === 'resuelto' ? 'resolved' : 'pending';
  const detailsLabel = expanded
    ? (isEnglish ? 'Hide case details' : 'Ocultar detalles del caso')
    : (isEnglish ? 'Show case details' : 'Mostrar detalles del caso');
  return (
    <div className={styles.catalogueHeader} data-precedent-list-card={record.id}>
      <div className={styles.catalogueCopy}>
        <p className={styles.catalogueMeta}>
          {classification && <span>{classification}</span>}
          <span>{labels[state]}</span>
          {record.folio && <span>{record.folio}</span>}
        </p>
        <h3 className={styles.catalogueTitle} title={record.nombre}>{title}</h3>
        <p className={styles.catalogueSummary}>{record.resumen}</p>
        <div className={styles.catalogueActions}>
          <Link href={`${isEnglish ? '/en' : ''}/casos-ia/${record.id}`} className={styles.action}>
            {labels.open}<ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className={styles.catalogueToggle}
            aria-label={detailsLabel}
            aria-expanded={expanded}
            onClick={onToggle}
          >
            {isEnglish ? 'Details' : 'Detalles'}
            <ChevronDown size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
      <PrecedentArtwork id={record.id} />
    </div>
  );
}
