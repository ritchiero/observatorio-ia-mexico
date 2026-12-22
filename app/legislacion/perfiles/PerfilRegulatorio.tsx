import Link from 'next/link';
import { profiles, regionFlags, type Copy, type Lang } from './perfiles-data';
import { scenarios } from './escenarios';
import s from './perfiles.module.css';

export default function PerfilRegulatorio({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  const t = (copy: Copy) => copy[en ? 1 : 0];
  return (
    <div className={s.page}>
      <div className={s.wrap}>
        <div className={s.breadcrumb}>
          <Link href={en ? '/en/legislacion' : '/legislacion'}>{t(['← Legislación','← Legislation'])}</Link>
          <span>{t(['Comparativa editorial','Editorial comparison'])}</span>
        </div>
        <header className={s.hero}>
          <p className={s.kicker}>{t(['OBSERVATORIO IA MÉXICO / ANÁLISIS LEGISLATIVO','OBSERVATORIO IA MÉXICO / LEGISLATIVE ANALYSIS'])}</p>
          <h1>{t(['¿Qué hace la ley','What does the law'])}<br /><em>{t(['ante el mismo caso?','do in the same case?'])}</em></h1>
          <p className={s.deck}>{t(['Una misma ley puede abrir un espacio de prueba y prohibir un uso. Aquí se compara cada medida por separado: a quién aplica, dónde termina y qué dice la fuente.','One law can create a testing space and ban a specific use. Compare each measure on its own terms: who it applies to, where it stops and what the source says.'])}</p>
        </header>
        <nav className={s.jump} aria-label={t(['Escenarios','Scenarios'])}>
          {scenarios.map(({ id, tab }, i) => (
            <a key={id} href={'#' + id}><span aria-hidden="true">0{i + 1}</span>{t(tab)}</a>
          ))}
          <a href="#fuentes">{t(['Instrumentos','Instruments'])}</a>
        </nav>
        <p className={s.note}>{t(['Selección de medidas, no mapa exhaustivo de la ley de cada país. Una ficha ausente no significa que no exista una regla.','Selected measures, not an exhaustive guide to each jurisdiction. A missing card does not mean there is no rule.'])}</p>

        {scenarios.map(({ id, tab, question, takeaway, measures }, i) => (
          <section className={s.scenario} id={id} key={id} aria-labelledby={id + '-title'}>
            <div className={s.scenarioHeader}>
              <p className={s.kicker}>0{i + 1} / {t(tab)}</p>
              <h2 id={id + '-title'}>{t(question)}</h2>
              <p>{t(takeaway)}</p>
            </div>
            <div className={s.cards}>
              {measures.map(m => (
                <article key={m.code} className={s.card} data-kind={m.kind}>
                  <p className={s.instrument}><span aria-hidden="true">{regionFlags[m.code]}</span> {t(m.instrument)}</p>
                  <p className={s.status}>{t(m.status)}</p>
                  <h3>{t(m.action)}</h3>
                  <dl>
                    <div><dt>{t(['A quién aplica','Who it applies to'])}</dt><dd>{t(m.appliesTo)}</dd></div>
                    <div><dt>{t(['Dónde termina','Where it stops'])}</dt><dd>{t(m.boundary)}</dd></div>
                  </dl>
                  <a className={s.source} href={m.href}>{t(m.basis)} <span aria-hidden="true">↗</span></a>
                </article>
              ))}
            </div>
          </section>
        ))}

        <section className={s.archive} id="fuentes" aria-labelledby="fuentes-title">
          <p className={s.kicker}>{t(['EL CONTEXTO','THE CONTEXT'])}</p>
          <h2 id="fuentes-title">{t(['No todos los textos hacen lo mismo','Not every instrument does the same thing'])}</h2>
          <div className={s.context}>
            <div><h3>{t(['Declarar un objetivo','Stating an objective'])}</h3><p>{t(profiles[0].measures.impulsa!.detail)} {t(['Corresponde a la Ley General del Senado, distinta de la iniciativa de Nadia Navarro.','This is the Senate’s General AI bill, separate from Nadia Navarro’s bill.'])}</p></div>
            <div><h3>{t(['Dar facultades','Granting authority'])}</h3><p>{t(profiles[2].secondary![0].detail)}</p></div>
          </div>
          <h3>{t(['Índice de instrumentos y fuentes','Index of instruments and sources'])}</h3>
          <ul className={s.index}>
            {profiles.map(p => (
              <li key={p.id}><span><span aria-hidden="true">{regionFlags[p.code]}</span> {t(p.name)}<small>{t(p.region)} · {t(p.status)}</small></span><a href={p.source.url}>{t(['Fuente oficial','Official source'])}<span className="sr-only">: {t(p.name)}</span> ↗</a></li>
            ))}
            <li><span><span aria-hidden="true">🇲🇽</span> {t(scenarios[0].measures[0].instrument)}<small>{t(scenarios[0].measures[0].status)}</small></span><a href={scenarios[0].measures[0].href}>{t(['Texto oficial','Official text'])} ↗</a></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
