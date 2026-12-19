'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { profiles, regionFlags, steps, type Profile, type Copy, type Lang, type Step } from './perfiles-data';
import s from './perfiles.module.css';

type Filter = 'all' | 'mx' | 'ref';
const filters: { id: Filter; label: Copy }[] = [
  { id: 'all', label: ['Todas','All'] },
  { id: 'mx', label: ['México','Mexico'] },
  { id: 'ref', label: ['Referencias','Benchmarks'] },
];
const blank = '—';

function RegionFlag({ code }: { code: Profile['code'] }) {
  return <span className={s.flag} aria-hidden="true">{regionFlags[code]}</span>;
}

export default function PerfilRegulatorio({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  const t = (c: Copy) => c[en ? 1 : 0];
  const [filter, setFilter] = useState<Filter>('all');
  const [axis, setAxis] = useState<Step | null>(null);
  const [selectedId, setSelectedId] = useState('mx-ley');
  const [selectedStep, setSelectedStep] = useState<Step | null>('impulsa');
  const evidenceRef = useRef<HTMLElement>(null);

  const scopeRows = profiles.filter(p => filter === 'all' || p.group === filter);
  const rows = scopeRows.filter(p => axis === null || p.measures[axis]);
  const active = rows.find(p => p.id === selectedId) ?? rows[0];
  const stage = active && !axis && active.id === selectedId
    ? selectedStep
    : (axis ?? steps.find(a => active?.measures[a.id])?.id ?? null);
  const measure = active && stage ? active.measures[stage] : undefined;
  const stageName = stage ? steps.find(a => a.id === stage)?.name : undefined;
  function select(id: string, stop: Step | null) {
    setSelectedId(id);
    setSelectedStep(stop);
    evidenceRef.current?.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 840px)').matches) {
      evidenceRef.current?.scrollIntoView({ block: 'start' });
    }
  }

  return (
    <div className={s.page}>
      <div className={s.wrap}>
        <div className={s.breadcrumb}>
          <Link href={en ? '/en/legislacion' : '/legislacion'}>{t(['← Legislación','← Legislation'])}</Link>
          <span>{t(['Muestra editorial · 19 dic 2026','Editorial sample · Dec 19, 2026'])}</span>
        </div>
        <header className={s.hero}>
          <div>
            <p className={s.kicker}>{t(['OBSERVATORIO IA MÉXICO / ANÁLISIS LEGISLATIVO','OBSERVATORIO IA MÉXICO / LEGISLATIVE ANALYSIS'])}</p>
            <h1>{t(['Perfil regulatorio','Regulatory profiles'])}<br /><em>{t(['de la IA','of AI'])}</em></h1>
          </div>
          <div className={s.intro}>
            <p>{t(['¿Qué hace cada propuesta? Compara las medidas de México con referencias internacionales, no países enteros.','What does each proposal do? Compare Mexican measures with international benchmarks, not entire countries.'])}</p>
            <p className={s.sample}>{t(['3 propuestas mexicanas · 5 referencias','3 Mexican proposals · 5 benchmarks'])}</p>
          </div>
        </header>

        <section className={s.stage} aria-label={t(['Escala de promoción a restricción','Promotion-to-restriction scale'])}>
          <div className={s.ends}><span>{t(['PROMOCIÓN','PROMOTION'])}</span><span>{t(['RESTRICCIÓN','RESTRICTION'])}</span></div>
          <div className={s.ruler} aria-hidden="true" />
          <div className={s.stops}>
            {steps.map((a, i) => (
              <button key={a.id} type="button" data-step={a.id} className={s.stop} aria-pressed={axis === a.id} onClick={() => setAxis(axis === a.id ? null : a.id)}>
                <span className={s.stepNumber}>0{i + 1}</span>
                <strong>{t(a.name)}</strong>
                <span className={s.stopDescription}>{t(a.detail)}</span>
              </button>
            ))}
          </div>
        </section>

        <div className={s.toolbar}>
          <div className={s.pills} role="group" aria-label={t(['Filtrar por origen','Filter by origin'])}>
            {filters.map(f => <button type="button" key={f.id} aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); }}>{t(f.label)}</button>)}
          </div>
          <div className={s.result} aria-live="polite">
            {rows.length} {t(['fichas','records'])}
            {axis && <button type="button" onClick={() => setAxis(null)}>{t(steps.find(a => a.id === axis)!.name)} ×</button>}
          </div>
        </div>

        <div className={s.workspace}>
          <section className={s.matrix} aria-label={t(['Comparación de medidas','Measure comparison'])}>
            <table>
              <caption className="sr-only">{t(['Medidas por ficha. Selecciona un punto para ver su evidencia.','Measures per record. Select a dot to see its evidence.'])}</caption>
              <thead><tr>
                <th scope="col">{t(['Instrumento','Instrument'])}</th>
                {steps.map(a => <th key={a.id} scope="col" data-step={a.id}>{t(a.name)}</th>)}
              </tr></thead>
              <tbody>
                {rows.map(p => (
                  <tr key={p.id} data-current={p.id === active?.id}>
                    <th scope="row">
                      <button type="button" className={s.instrument} onClick={() => select(p.id, axis ?? steps.find(a => p.measures[a.id])?.id ?? null)}>
                        <span className={s.region}><RegionFlag code={p.code} />{t(p.region)}</span>
                        <span className={s.instrumentTitle}>{t(p.name)}</span>
                        <span className={s.status}>{t(p.status)}</span>
                      </button>
                    </th>
                    {steps.map(a => <td key={a.id} data-step={a.id}>{p.measures[a.id]
                      ? <button className={s.dot} type="button" aria-label={t(a.name) + ': ' + t(p.name)} aria-pressed={p.id === active?.id && a.id === stage}
                           onClick={() => { if (axis && axis !== a.id) setAxis(null); select(p.id, a.id); }} />
                      : <span aria-label={t(['Sin medida clasificada','No classified measure'])} className={s.blank}>{blank}</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className={s.empty}>
              <p>{t(['No hay una medida de este tipo clasificada para esta selección.','No measure of this type is classified for this selection.'])}</p>
              <button type="button" onClick={() => { setAxis(null); setFilter('all'); }}>{t(['Restablecer filtros','Reset filters'])}</button>
            </div>}
          </section>
          <aside ref={evidenceRef} tabIndex={-1} className={s.evidence} aria-labelledby="perfil-evidencia">
            <p className={s.kicker} id="perfil-evidencia">{t(['FICHA DE LECTURA','EVIDENCE CARD'])}</p>
            {active ? <>
              <h2>{t(active.name)}</h2>
              <p className={s.sub}><RegionFlag code={active.code} />{t(active.region)} · {t(active.status)}</p>
              {measure && stageName && <section className={s.measure} data-step={stage ?? undefined}>
                <p className={s.measureBadge}>{t(stageName)}</p>
                <h3>{t(measure.label)}</h3>
                <p>{t(measure.detail)}</p>
                {measure.url && <a href={measure.url}>{t(['Ver sustento ↗','Read evidence ↗'])}</a>}
              </section>}
              <dl className={s.facts}>
                <div><dt>{t(['Alcance','Scope'])}</dt><dd>{t(active.scope)}</dd></div>
                <div><dt>{t(['Intervención','Intervention'])}</dt><dd>{t(active.timing)}</dd></div>
              </dl>
              {active.secondary?.map(e => <div key={e.label[0]} className={s.secondary}>
                <h3>{t(e.label)}</h3><p>{t(e.detail)}</p>
                {e.url && <a href={e.url}>{t(['Ver sustento ↗','Read evidence ↗'])}</a>}
              </div>)}
              <a className={s.primary} href={active.source.url}>{t(['Fuente oficial','Official source'])}<span>{active.source.label} ↗</span></a>
            </> : <p>{t(['Cambia los filtros para recuperar las fichas.','Change the filters to see records again.'])}</p>}
          </aside>
        </div>

        <details className={s.method}>
          <summary>{t(['Cómo leer esta escala','How to read this scale'])}</summary>
          <p>{t(['Cada punto es una medida u objetivo documentado, no una calificación. Una ficha puede encender varios puntos. El guion significa «sin medida clasificada», no «no existe». El fomento declarado como objetivo se distingue de un incentivo concreto.','Each dot is a documented measure or objective, not a score. A record can light up multiple points. A dash means “not classified,” not “absent.” Stated promotion objectives are distinguished from concrete incentives.'])}</p>
          <p>{t(['La muestra no representa todo el catálogo. Organizar facultades, prever sanciones y el momento de intervención se leen aparte. Las referencias internacionales comparan instrumentos, no sistemas jurídicos completos.','The sample does not represent the full catalog. Allocation of powers, penalties and timing are described separately. The international benchmarks compare individual instruments, not entire legal systems.'])}</p>
        </details>
      </div>
    </div>
  );
}
