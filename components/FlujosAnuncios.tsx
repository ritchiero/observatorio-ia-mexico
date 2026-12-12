'use client';

import { useId } from 'react';
import { ambitoKeys, DIAS_SIN_NOVEDAD, seguimientoKeys, type AmbitoFlujo, type EscalaPresentacion, type SeguimientoFlujo } from '@/lib/anuncios-flujo';
import styles from './flujos-anuncios.module.css';

type Row<K extends string> = { key: K; n: number; es: string; en: string; color: string };
type Count<K extends string> = Record<K, number>;

const seguimiento = {
  realizado: ['Operando o concluido', 'Operating or completed', '#4563a6'],
  abierto: ['Prometido o en desarrollo', 'Promised or in development', '#5978c9'],
  retrasado: ['Retraso documentado', 'Documented delay', '#b04b91'],
  plazo: ['Plazo vencido o incumplido', 'Missed or expired commitment', '#a84779'],
  sin_novedades: ['Sin novedad registrada', 'No recorded update', '#7955ae'],
  abandonado: ['Abandono registrado', 'Recorded abandonment', '#5b5475'],
  sin_clasificar: ['Sin clasificar', 'Unclassified', '#6f7186'],
} as const;
const ambitos = {
  federal: ['Federal', 'Federal', '#4589ce'],
  local: ['Estatal o municipal', 'State or municipal', '#a248ab'],
  nacional: ['Nacional autónomo', 'Autonomous national', '#7955ae'],
  mixto: ['Mixto', 'Joint scope', '#b04b91'],
  sin_clasificar: ['Ámbito no identificado', 'Scope not identified', '#6f7186'],
} as const;

function rowsOf<K extends string>(keys: readonly K[], labels: Record<K, readonly [string, string, string]>, counts: Count<K>): Row<K>[] {
  return keys.map(key => ({ key, n: counts[key], es: labels[key][0], en: labels[key][1], color: labels[key][2] }));
}

const shortScope: Record<AmbitoFlujo, [string, string]> = {
  federal: ['Federal', 'Federal'],
  local: ['Local', 'Local'],
  nacional: ['Autónomo', 'Autonomous'],
  mixto: ['Mixto', 'Joint'],
  sin_clasificar: ['Sin identificar', 'Unknown'],
};
type Cross = Record<string, Count<SeguimientoFlujo>>;
export type VariableAnuncios = 'ambito' | EscalaPresentacion;
const dateColors = ['#3e85c9', '#5477c6', '#6967b8', '#8b61b1', '#9c51a8', '#b25491', '#9762b9', '#5575a5'];
function presentationRows(periods: Cross): Row<string>[] {
  return Object.keys(periods).sort((a, b) => a.localeCompare(b)).map((key, index) => {
    const [year, quarter] = key.split('-');
    return {
      key,
      n: Object.values(periods[key]).reduce((a,b) => a+b,0),
      es: key === 'sin-fecha' ? 'Sin fecha' : quarter ? `${year} · T${quarter}` : year,
      en: key === 'sin-fecha' ? 'Undated' : quarter ? `${year} · Q${quarter}` : year,
      color: key === 'sin-fecha' ? '#6f7186' : dateColors[index % dateColors.length],
    };
  });
}
type Junction<K extends string> = {
  rows: Row<string>[];
  label: string;
  short: (key: string) => string | undefined;
  count: (origin: string, destination: K) => number;
  selected: string | null;
  onChange: (value: string | null) => void;
};

function layout<K extends string>(rows: Row<K>[], scale: number, min: number, gap: number) {
  let next = 0;
  return rows.map(row => {
    const h = row.n * scale, slot = Math.max(min, h + gap);
    const node = { ...row, h, slot, y: next + (slot - h) / 2 };
    next += slot;
    return node;
  });
}

function ribbon(x1: number, s: number, x2: number, t: number, h: number) {
  const bend = (x2 - x1) * .47;
  return `M ${x1} ${s} C ${x1+bend} ${s}, ${x2-bend} ${t}, ${x2} ${t} v ${h} C ${x2-bend} ${t+h}, ${x1+bend} ${s+h}, ${x1} ${s+h} Z`;
}

function Sankey<K extends string>({ title, root, rows, en, total, selected, onChange, junction, second }: {
  title: string;
  root: string;
  rows: Row<K>[];
  en: boolean;
  total: number;
  selected: K | null;
  onChange: (value: K | null) => void;
  junction?: Junction<K>;
  second?: boolean;
}) {
  const uid = useId();
  const name = (r: Row<string>) => en ? r.en : r.es;
  const scale = Math.min(2.5, 265 / total);
  const destinations = layout(rows, scale, 49, 15);
  const origins = layout(junction?.rows ?? [], scale, 40, 14);
  const destinationHeight = destinations.reduce((n, r) => n + r.slot, 0);
  const originHeight = origins.reduce((n, r) => n + r.slot, 0);
  const height = Math.max(destinationHeight, originHeight);
  const end = (height - destinationHeight) / 2;
  const middle = (height - originHeight) / 2;
  let source = (height - total * scale) / 2;
  const totalY = source;
  const colored = junction ? origins : destinations;
  const left = colored.filter(r => r.n).map(r => {
    const s = source;
    source += r.h;
    return { ...r, s, t: r.y + (junction ? middle : end) };
  });
  // Each junction conserves the same units; no inferred events or timelines.
  const out = new Map(destinations.map(r => [r.key, r.y + end]));
  const right = junction ? origins.flatMap(o => {
    let y = o.y + middle;
    return destinations.flatMap(r => {
      const n = junction.count(o.key, r.key);
      if (!n) return [];
      const h = n * scale, t = out.get(r.key)!;
      const band = { o, r, s: y, t, h, n };
      y += h;
      out.set(r.key, t + h);
      return [band];
    });
  }) : [];
  const graphX = 48;
  const fades = (key: string, active: string | null | undefined) => Boolean(active && active !== key);
  const gradient = (key: string) => `${uid}-${key}`;
  return (
    <figure className={styles.figure} aria-label={title}>
      <figcaption className={styles.title}><span aria-hidden="true">{second ? '02' : '01'}</span>{title}</figcaption>
      <div className={styles.columns} data-junction={Boolean(junction)} aria-hidden="true">
        <span>Total</span>
        <span>{junction?.label ?? ''}</span>
        <span>{junction ? (en ? 'Status' : 'Situación') : (en ? 'Scope' : 'Ámbito')}</span>
      </div>
      <div className={styles.chart}>
        <div className={styles.root}><strong>{total}</strong><span>{root}</span></div>
        <div className={styles.plot} style={{ height }}>
          <svg aria-hidden="true" className={styles.diagram} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
            <defs>
              {left.map(r => <linearGradient id={gradient('in-'+r.key)} key={r.key} x1="0%" x2="100%" y1="0%" y2="0%">
                <stop stopColor="#63a9df" /><stop offset="100%" stopColor={r.color} />
              </linearGradient>)}
              {right.map(({o,r}) => <linearGradient id={gradient(o.key+'-'+r.key)} key={o.key+'-'+r.key} x1="0%" x2="100%" y1="0%" y2="0%">
                <stop stopColor={o.color} /><stop offset="100%" stopColor={r.color} />
              </linearGradient>)}
            </defs>
            <rect x="0" y={totalY} width="1" height={total * scale} fill="#4589ce" />
            {left.map(r => <g key={r.key} className={styles.band} opacity={fades(r.key, junction ? junction.selected : selected) ? .16 : 1}>
              <path fill={`url(#${gradient('in-'+r.key)})`} fillOpacity={.35} d={ribbon(1, r.s, junction ? graphX : 99, r.t, r.h)} />
              <rect x={junction ? graphX : 99} width="1" y={r.t} height={r.h} fill={r.color} />
            </g>)}
            {right.map(({o,r,s,t,h,n}) => <path key={o.key+'-'+r.key} data-flow-from={o.key} data-flow-to={r.key} data-flow-count={n}
              className={styles.band} opacity={fades(o.key,junction?.selected) || fades(r.key,selected) ? .13 : 1}
              fill={`url(#${gradient(o.key+'-'+r.key)})`} fillOpacity={.40} d={ribbon(graphX+1,s,99,t,h)}>
              <title>{name(o)} → {name(r)}: {n}</title>
            </path>)}
            {junction && destinations.filter(r => r.n).map(r => <rect key={r.key} x="99" y={r.y+end} width="1" height={r.h}
              opacity={fades(r.key,selected) ? .25 : 1} fill={r.color} />)}
          </svg>
          {junction && origins.map(o => (
            <button key={o.key} type="button" className={styles.origin} style={{ top: o.y + middle + o.h / 2 }}
              data-sankey-origin={o.key} aria-label={`${name(o)}: ${o.n}`} aria-pressed={junction.selected === o.key}
              onClick={() => junction.onChange(junction.selected === o.key ? null : o.key)}>
              {junction.short(o.key) ?? name(o)} <strong>{o.n}</strong>
            </button>
          ))}
        </div>
        <ul className={styles.rows} style={{ paddingBlock: end }}>
          {destinations.map(r => (
            <li key={r.key} style={{ height: r.slot }}>
              <button type="button" className={styles.row} data-sankey-filter={r.key} disabled={!r.n} aria-pressed={selected === r.key}
                onClick={() => onChange(selected === r.key ? null : r.key)}>
                <span className={styles.dot} style={{ backgroundColor: r.color }} aria-hidden="true" />
                <span>{name(r)}</span><strong>{r.n}</strong>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

export default function FlujosAnuncios({ locale, total, rawTotal, grouped, setGrouped, status, scopes, cross, periodoCross, variable, onVariable, periodo, onPeriodo, estado, ambito, onEstado, onAmbito }: {
  locale: 'es' | 'en'; total: number; rawTotal: number; grouped: boolean; setGrouped: (v: boolean) => void;
  status: Count<SeguimientoFlujo>; scopes: Count<AmbitoFlujo>; cross: Cross; periodoCross: Cross;
  variable: VariableAnuncios; onVariable: (v: VariableAnuncios) => void;
  periodo: string | null; onPeriodo: (v: string | null) => void;
  estado: SeguimientoFlujo | null; ambito: AmbitoFlujo | null;
  onEstado: (v: SeguimientoFlujo | null) => void; onAmbito: (v: AmbitoFlujo | null) => void;
}) {
  if (!total) return null;
  const en = locale === 'en';
  const root = grouped ? (en ? 'Initiatives' : 'Iniciativas') : (en ? 'Announcements' : 'Anuncios');
  const scopeRows = rowsOf(ambitoKeys, ambitos, scopes);
  const byScope = variable === 'ambito';
  const views = [['ambito','Ámbito','Scope'],['anio','Año','Year'],['trimestre','Trimestre','Quarter']] as const;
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
      <div className={styles.variables}>
        <span>{en ? 'Group by' : 'Agrupar por'}</span>
        <div role="group" className={styles.mode} aria-label={en ? 'Flow variable' : 'Variable del flujo'}>
          {views.map(([key, es, english]) => <button key={key} type="button" aria-pressed={variable === key}
            onClick={() => onVariable(key)}>{en ? english : es}</button>)}
        </div>
      </div>
      <div className={styles.figures}>
        <Sankey title={en ? 'From announcement to current status' : 'Del anuncio a su situación actual'} root={root} rows={rowsOf(seguimientoKeys, seguimiento, status).filter(r => r.n > 0 || ['retrasado','sin_novedades','abandonado'].includes(r.key))} en={en} total={total} selected={estado} onChange={onEstado}
          junction={byScope ? {
            rows: scopeRows.filter(r => r.n > 0), label: en ? 'Scope' : 'Ámbito',
            short: key => shortScope[key as AmbitoFlujo]?.[en ? 1 : 0],
            count: (o,s) => cross[o][s], selected: ambito, onChange: v => onAmbito(v as AmbitoFlujo | null),
          } : {
            rows: presentationRows(periodoCross), label: en ? 'Announcement date' : 'Fecha de presentación',
            short: () => undefined, count: (o,s) => periodoCross[o][s], selected: periodo, onChange: onPeriodo,
          }} />
        <Sankey second title={en ? 'Who made the announcement?' : '¿Quién lo anunció?'} root={root} rows={scopeRows.filter(r => r.n > 0 || ['federal','local'].includes(r.key))} en={en} total={total} selected={ambito} onChange={onAmbito} />
      </div>
      <div className={styles.notes}>
        <p>{en ? 'Select a destination to see its announcements below.' : 'Selecciona una categoría para ver sus anuncios abajo.'}</p>
        <details>
          <summary>{en ? 'How we count' : 'Cómo se cuenta'}</summary>
          <p>{en
            ? `We group only documented links; that is not a census of every unique AI project. A delay needs a documented postponement. An expired or unfulfilled commitment does not, by itself, prove delay or abandonment. No recorded update usually means at least ${DIAS_SIN_NOVEDAD} days without a later source in the register, or a review that found no progress. The scope is assigned to the institution responsible, not where the work happens. The announcement date is the date in the register, not the update or deadline. For grouped initiatives we use the earliest known announcement.`
            : `Solo agrupamos vínculos documentados; no es un censo definitivo de proyectos únicos. El retraso exige evidencia de que el calendario se recorrió. Un plazo vencido o un compromiso incumplido no prueban por sí solos retraso ni abandono. Sin novedad registrada suele indicar al menos ${DIAS_SIN_NOVEDAD} días sin una fuente posterior en la ficha, o una revisión que no encontró avance. El ámbito corresponde a la institución responsable, no al lugar de la obra. Para fecha de presentación usamos la fecha del anuncio, no la de actualización ni el plazo prometido. Si una iniciativa agrupa varios anuncios, usamos el primero con fecha registrada.`}</p>
        </details>
      </div>
    </div>
  );
}
