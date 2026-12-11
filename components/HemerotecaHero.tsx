import { ArrowDownRight } from 'lucide-react';
import styles from './hemeroteca-hero.module.css';

const copy = {
  es: {
    label: 'Observatorio IA México / Archivo público',
    title: 'Hemeroteca',
    intro: 'Consulta iniciativas, resoluciones y anuncios sobre IA en México. Ve directo al documento oficial.',
    action: 'Buscar en el archivo',
    credits: 'Portadas de publicaciones oficiales:',
  },
  en: {
    label: 'Observatorio IA México / Public archive',
    title: 'Archive',
    intro: 'Find legislative proposals, court decisions and public announcements on AI in Mexico, with links to official sources.',
    action: 'Search the archive',
    credits: 'Covers from official publications:',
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
          <div className={styles.art} aria-hidden="true">
            <span className={styles.dof} />
            <span className={styles.semanario} />
            <span className={styles.gaceta} />
          </div>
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
          <a href="https://dof.gob.mx/abrirPDF.php?archivo=11122026-MAT.pdf&amp;anio=2026&amp;repo=">DOF</a>
          {' · '}
          <a href="https://www.scjn.gob.mx/sites/default/files/gaceta/documentos/2025-12/01_NOV_COMPLETO.pdf">Gaceta del Semanario Judicial de la Federación</a>
          {' · '}
          <a href="https://sil.gobernacion.gob.mx/Archivos/Documentos/2025/11/asun_4978516_20251120_1763686517.pdf">Gaceta Parlamentaria</a>.
        </p>
      </div>
    </section>
  );
}
