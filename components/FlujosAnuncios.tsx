'use client';

import { ambitoKeys, DIAS_SIN_NOVEDAD, seguimientoKeys, type AmbitoFlujo, type SeguimientoFlujo } from '@/lib/anuncios-flujo';
import styles from './flujos-anuncios.module.css';

type Row<K extends string> = { key: K; n: number; es: string; en: string; color: string };
type Count<K extends string> = Record<K, number>;

const seguimiento = {
  realizado: ['Operando o concluido', 'Operating or completed', '#12514a'],
  abierto: ['Prometido o en desarrollo', 'Promised or in development', '#477aa4'],
  retrasado: ['Retraso documentado', 'Documented delay', '#bc702b'],
  plazo: ['Plazo vencido o incumplido', 'Missed or expired commitment', '#b75150'],
  sin_novedades: ['Sin novedad registrada', 'No recorded update', '#80709e'],
  abandonado: ['Abandono registrado', 'Recorded abandonment', '#5c6370'],
  sin_clasificar: ['Sin clasificar', 'Unclassified', '#7c8692'],
} as const;
const ambitos = {
  federal: ['Federal', 'Federal', '#12514a'],
  local: ['Estatal o municipal', 'State or municipal', '#477aa4'],
  nacional: ['Nacional autónomo', 'Autonomous national', '#80709e'],
  mixto: ['Mixto', 'Joint scope', '#bc702b'],
  sin_clasificar: ['Ámbito no identificado', 'Scope not identified', '#7c8692'],
} as const;

function rowsOf<K extends string>(keys: readonly K[], labels: Record<K, readonly [string, string, string]>, counts: Count<K>): Row<K>[] {
  return keys.map(key => ({ key, n: counts[key], es: labels[key][0], en: labels[key][1], color: labels[key][2] }));
}

function Sankey<K extends string>({ title, root, rows, en, total, selected, onChange }: {
  title: string;
  root: string;
  rows: Row<K>[];
  en: boolean;
  total: number;
  selected: K | null;
  onChange: (value: K | null) => void;
}) {
  // All bands use the same scale (including the trunk). Destination labels
  // are HTML, stay readable at narrow widths, and double as keyboard controls.
  const step = 42;
  const height = rows.length * step;
  const bandHeight = step - 7;
  const scale = Math.min((height - 16) / total, bandHeight / Math.max(1, ...rows.map(r => r.n)));
  const center = (height - total * scale) / 2;
  const bands = rows.map((row, i) => {
    const h = scale * row.n;
    const t = i * step + (step - h) / 2;
    const s = center + rows.slice(0, i).reduce((n, previous) => n + previous.n, 0) * scale;
    return { ...row, h, t, s };
  });
  return (
    <figure className={styles.figure} aria-label={title}>
      <figcaption className={styles.title}>{title}</figcaption>
      <div className={styles.chart}>
        <div className={styles.root}><strong>{total}</strong><span>{root}</span></div>
        <svg aria-hidden="true" className={styles.diagram} style={{ height }} viewBox={`0 0 120 ${height}`} preserveAspectRatio="none">
          <rect x="0" y={center} width="3" height={total * scale} fill="#163e4d" />
          {bands.filter(b => b.n).map(({ key, s, t, h, color }) => (
            <g key={key} className={styles.band} opacity={selected && key !== selected ? 0.27 : 1}>
              <path fill={color} fillOpacity={0.36} d={`M3 ${s}C44 ${s} 75 ${t} 115 ${t} L115 ${t+h} C75 ${t+h} 44 ${s+h} 3 ${s+h}Z`} />
              <rect x="115" width="5" y={t} height={h} fill={color} />
            </g>
          ))}
        </svg>
        <ul className={styles.rows}>
          {rows.map(({ key, n, es, en: labelEn, color }) => (
            <li key={key}>
              <button type="button" className={styles.row} data-sankey-filter={key} disabled={!n} aria-pressed={selected === key}
                onClick={() => onChange(selected === key ? null : key)}>
                <span className={styles.dot} style={{ backgroundColor: color }} aria-hidden="true" />
                <span>{en ? labelEn : es}</span><strong>{n}</strong>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

export default function FlujosAnuncios({ locale, total, rawTotal, grouped, setGrouped, status, scopes, estado, ambito, onEstado, onAmbito }: {
  locale: 'es' | 'en'; total: number; rawTotal: number; grouped: boolean; setGrouped: (v: boolean) => void;
  status: Count<SeguimientoFlujo>; scopes: Count<AmbitoFlujo>;
  estado: SeguimientoFlujo | null; ambito: AmbitoFlujo | null;
  onEstado: (v: SeguimientoFlujo | null) => void; onAmbito: (v: AmbitoFlujo | null) => void;
}) {
  if (!total) return null;
  const en = locale === 'en';
  const root = grouped ? (en ? 'Initiatives' : 'Iniciativas') : (en ? 'Announcements' : 'Anuncios');
  return (
    <div className={styles.section} data-anuncios-sankey>
      <div className={styles.bar}>
        <div>
          <h3>{en ? 'Where the announcements stand' : 'Qué pasó con lo anunciado'}</h3>
          <p>{grouped
            ? en ? `${rawTotal} announcements → ${total} tracked initiatives. Linked milestones are counted once.` : `${rawTotal} anuncios → ${total} iniciativas de seguimiento. Los hitos vinculados se cuentan una sola vez.`
            : en ? 'One row per announcement. A single initiative can have several announcements.' : 'Un registro por anuncio. Una iniciativa puede tener varios anuncios.'}</p>
        </div>
        <div role="group" className={styles.mode} aria-label={en ? 'Counting unit' : 'Unidad de conteo'}>
          <button type="button" aria-pressed={grouped} onClick={() => setGrouped(true)}>{en ? 'By initiative' : 'Por iniciativa'}</button>
          <button type="button" aria-pressed={!grouped} onClick={() => setGrouped(false)}>{en ? 'By announcement' : 'Por anuncio'}</button>
        </div>
      </div>
      <div className={styles.figures}>
        <Sankey title={en ? 'By follow-up status' : 'Por seguimiento'} root={root} rows={rowsOf(seguimientoKeys, seguimiento, status).filter(r => r.n > 0 || ['retrasado','sin_novedades','abandonado'].includes(r.key))} en={en} total={total} selected={estado} onChange={onEstado} />
        <Sankey title={en ? 'By responsible institution' : 'Por ámbito de la institución'} root={root} rows={rowsOf(ambitoKeys, ambitos, scopes).filter(r => r.n > 0 || ['federal','local'].includes(r.key))} en={en} total={total} selected={ambito} onChange={onAmbito} />
      </div>
      <div className={styles.notes}>
        <p>{en ? 'Select a destination to see its announcements below.' : 'Selecciona una categoría para ver sus anuncios abajo.'}</p>
        <details>
          <summary>{en ? 'How we count' : 'Cómo se cuenta'}</summary>
          <p>{en
            ? `We group only documented links; that is not a census of every unique AI project. A delay needs a documented postponement. An expired or unfulfilled commitment does not, by itself, prove delay or abandonment. No recorded update usually means at least ${DIAS_SIN_NOVEDAD} days without a later source in the register, or a review that found no progress. The scope is assigned to the institution responsible, not where the work happens.`
            : `Solo agrupamos vínculos documentados; no es un censo definitivo de proyectos únicos. El retraso exige evidencia de que el calendario se recorrió. Un plazo vencido o un compromiso incumplido no prueban por sí solos retraso ni abandono. Sin novedad registrada suele indicar al menos ${DIAS_SIN_NOVEDAD} días sin una fuente posterior en la ficha, o una revisión que no encontró avance. El ámbito corresponde a la institución responsable, no al lugar de la obra.`}</p>
        </details>
      </div>
    </div>
  );
}
