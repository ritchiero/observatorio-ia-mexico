import { ArrowDownRight } from 'lucide-react';
import styles from './legislative-catalogue-hero.module.css';

const copy = {
  es: {
    label: 'Observatorio IA México / Poder Legislativo',
    title: 'Legislación sobre IA',
    intro: 'Seguimiento de iniciativas, dictámenes y leyes sobre inteligencia artificial en México.',
    action: 'Explorar iniciativas',
    photo: 'Salón de sesiones de la Cámara de Diputados, San Lázaro. Foto: ',
    treatment: 'Tratamiento y recorte en azul.',
    stats: ['Iniciativas', 'Activas', 'Desechadas', 'Aprobadas'],
  },
  en: {
    label: 'Observatorio IA México / Legislature',
    title: 'AI legislation',
    intro: 'Tracking bills, committee reports and laws on artificial intelligence in Mexico.',
    action: 'Explore bills',
    photo: 'Chamber of Deputies plenary hall, San Lázaro. Photo: ',
    treatment: 'Blue treatment and crop.',
    stats: ['Bills', 'Active', 'Discarded', 'Approved'],
  },
};

type HeroCounts = {
  total: number;
  activas: number;
  desechadas: number;
  aprobadas: number;
};

export default function LegislativeCatalogueHero({
  locale,
  counts,
}: {
  locale: keyof typeof copy;
  counts: HeroCounts;
}) {
  const t = copy[locale];
  const values = [counts.total, counts.activas, counts.desechadas, counts.aprobadas];

  return (
    <section className={styles.hero} data-legislative-catalogue-hero aria-labelledby="legislative-catalogue-title">
      <div className={styles.sheet}>
        <div className={styles.stage}>
          <div className={styles.copy}>
            <p className={styles.label}><span aria-hidden="true" />{t.label}</p>
            <h1 id="legislative-catalogue-title" className={styles.title}>{t.title}</h1>
            <p className={styles.intro}>{t.intro}</p>
            <a href="#legislative-catalogue" className={styles.action}>
              {t.action}<ArrowDownRight aria-hidden="true" size={16} />
            </a>
          </div>
          <div aria-hidden="true" className={styles.art} />
        </div>
        <dl className={styles.stats}>
          {t.stats.map((label, index) => (
            <div className={styles.stat} key={label}>
              <dt>{label}</dt>
              <dd>{values[index]}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.credit}>
          {t.photo}
          <a href="https://commons.wikimedia.org/wiki/File:C%C3%A1mara_de_Diputados_del_Congreso_de_la_Uni%C3%B3n.jpg">
            EneasMx / Wikimedia Commons
          </a>
          {' · '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
          {' · '}{t.treatment}
        </p>
      </div>
    </section>
  );
}
