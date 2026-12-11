import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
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

function CardArt({ record }: { record: PrecedentCardRecord }) {
  const art = precedentArt(record.id, record.temaIA);
  const id = `precedent-art-${record.id.replace(/[^a-z0-9-]/gi, '')}`;
  return (
    <span className={styles.art} aria-hidden="true" data-motif={art.motif}>
      <svg viewBox="0 0 400 310" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id={`${id}-base`} x2="1" y2="1">
            <stop stopColor={art.palette[0]} />
            <stop offset=".61" stopColor={art.palette[1]} />
            <stop offset="1" stopColor={art.palette[2]} />
          </linearGradient>
          <radialGradient id={`${id}-light`}>
            <stop stopColor={art.palette[3]} stopOpacity=".94" />
            <stop offset="1" stopColor={art.palette[3]} stopOpacity="0" />
          </radialGradient>
          <pattern id={`${id}-grid`} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".78" fill="white" opacity=".55" />
          </pattern>
          <filter id={`${id}-grain`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch" seed={art.seed} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="400" height="310" fill={`url(#${id}-base)`} />
        <ellipse cx={art.light[0]} cy={art.light[1]} rx="232" ry="170" fill={`url(#${id}-light)`} />
        <rect width="400" height="310" filter={`url(#${id}-grain)`} opacity=".28" style={{ mixBlendMode: 'multiply' }} />
        <path d="M242 13H396V132H351V280H273V190H242ZM28 163H98V290H28Z" fill={`url(#${id}-grid)`} opacity=".57" />
        <g transform="translate(60 33)" fill="none" stroke="#fffdf0" strokeLinejoin="round" strokeLinecap="round">
          <path d={art.path} strokeWidth="10" opacity=".09" />
          <path d={art.path} strokeWidth="1.45" opacity=".76" />
          <path d={art.detail} strokeWidth="1" strokeDasharray="1.5 5" opacity=".62" />
        </g>
      </svg>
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
            <CardArt record={record} />
          </Link>
        );
      })}
    </div>
  );
}
