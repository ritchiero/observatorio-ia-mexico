import { ArrowDownRight } from 'lucide-react';
import styles from './judicial-catalogue-hero.module.css';

const copy = {
  es: {
    label: 'Observatorio IA México / Poder Judicial',
    title: 'Criterios de IA',
    intro: 'Jurisprudencias, tesis aisladas y casos sobre inteligencia artificial en la justicia mexicana.',
    action: 'Explorar casos',
    stats: ['Casos', 'Con criterio', 'Jurisprudencias', 'Tesis aisladas'],
  },
  en: {
    label: 'Observatorio IA México / Judiciary',
    title: 'Criteria for AI',
    intro: 'Binding precedents, isolated theses and cases on artificial intelligence in Mexico’s courts.',
    action: 'Explore cases',
    stats: ['Cases', 'With precedent', 'Binding precedents', 'Isolated theses'],
  },
};

type HeroCounts = {
  total: number;
  conCriterio: number;
  jurisprudencias: number;
  tesisAisladas: number;
};

export default function JudicialCatalogueHero({
  locale,
  counts,
  loading,
}: {
  locale: keyof typeof copy;
  counts: HeroCounts;
  loading: boolean;
}) {
  const t = copy[locale];
  const values = [counts.total, counts.conCriterio, counts.jurisprudencias, counts.tesisAisladas];

  return (
    <section className={styles.hero} data-judicial-catalogue-hero aria-labelledby="judicial-catalogue-title">
      <div className={styles.sheet}>
        <div className={styles.stage}>
          <div className={styles.copy}>
            <p className={styles.label}><span aria-hidden="true" />{t.label}</p>
            <h1 id="judicial-catalogue-title" className={styles.title}>{t.title}</h1>
            <p className={styles.intro}>{t.intro}</p>
            <a href="#judicial-catalogue" className={styles.action}>
              {t.action}<ArrowDownRight aria-hidden="true" size={16} />
            </a>
          </div>
          <div aria-hidden="true" className={styles.art} />
        </div>
        <dl className={styles.stats} aria-busy={loading}>
          {t.stats.map((label, index) => (
            <div className={styles.stat} key={label}>
              <dt>{label}</dt>
              <dd>{loading ? '—' : values[index]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
