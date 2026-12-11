import { ArrowDownRight } from 'lucide-react';
import styles from './hemeroteca-hero.module.css';

const copy = {
  es: {
    label: 'Observatorio IA México / Archivo público',
    title: 'Hemeroteca',
    intro: 'Consulta iniciativas, resoluciones y anuncios sobre IA en México. Ve directo al documento oficial.',
    action: 'Buscar en el archivo',
    credits: 'Portadas históricas de la Hemeroteca Nacional Digital de México:',
  },
  en: {
    label: 'Observatorio IA México / Public archive',
    title: 'Archive',
    intro: 'Find legislative proposals, court decisions and public announcements on AI in Mexico, with links to official sources.',
    action: 'Search the archive',
    credits: 'Historical front pages from Mexico’s National Digital Newspaper Library:',
  },
};

export default function HemerotecaHero({
  locale,
  stats,
  canSearch,
}: {
  locale: keyof typeof copy;
  stats: Array<{ n: number; label: string }>;
  canSearch: boolean;
}) {
  const t = copy[locale];

  return (
    <section className={styles.hero} data-hemeroteca-hero aria-labelledby="hemeroteca-title">
      <div className={styles.sheet}>
        <div className={styles.stage}>
          <div className={styles.copy}>
            <p className={styles.label}><span aria-hidden="true" />{t.label}</p>
            <h1 id="hemeroteca-title" className={styles.title}>{t.title}</h1>
            <p className={styles.intro}>{t.intro}</p>
            {canSearch && <a href="#archive-search" className={styles.action}>
              {t.action}<ArrowDownRight aria-hidden="true" size={16} />
            </a>}
          </div>
          <div className={styles.art} aria-hidden="true" />
        </div>

        <dl className={styles.stats}>
          {stats.map(({ n, label }) => (
            <div className={styles.stat} key={label}>
              <dt>{label}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>

        <p className={styles.credit}>
          {t.credits}{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Reporte_de_El_Imparcial_-_p%C3%A1gina_1_(24-1-1907).pdf"><i>El Imparcial</i> (1907)</a>
          {' · '}
          <a href="https://commons.wikimedia.org/wiki/File:Reporte_de_El_Informador_-_p%C3%A1gina_1_(5-10-1917).pdf"><i>El Informador</i> (1917)</a>.
        </p>
      </div>
    </section>
  );
}
