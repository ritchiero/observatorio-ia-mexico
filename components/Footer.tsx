import type { Locale } from '@/lib/i18n/dictionary';

const T = {
  es: {
    iniciativa: 'Iniciativa ciudadana · Datos abiertos CC-BY 4.0',
    monitoreo: 'Monitoreo documentado con fuentes públicas verificables',
    proceso: 'Ley General de IA',
    historial: 'Historial',
    auditoria: 'Auditoría',
    metodologia: 'Metodología',
    privacidad: 'Aviso de privacidad',
    rss: 'RSS',
    datosJson: 'Datos abiertos (JSON)',
    de: 'Una iniciativa de',
    dirigida: 'Dirigida por',
    rutaProceso: '/proceso-legislativo',
    rutaHistorial: '/historial',
    rutaAuditoria: '/auditoria',
    rutaMetodologia: '/metodologia',
    rutaPrivacidad: '/privacidad',
  },
  en: {
    iniciativa: 'Citizen initiative · CC-BY 4.0 Open Data',
    monitoreo: 'Documented monitoring against verifiable public sources',
    proceso: 'General AI Law',
    historial: 'History',
    auditoria: 'Audit',
    metodologia: 'Methodology',
    privacidad: 'Privacy notice',
    rss: 'RSS',
    datosJson: 'Open data (JSON)',
    de: 'An initiative by',
    dirigida: 'Led by',
    rutaProceso: '/en/proceso-legislativo',
    rutaHistorial: '/en/historial',
    rutaAuditoria: '/en/auditoria',
    rutaMetodologia: '/en/metodologia',
    rutaPrivacidad: '/en/privacidad',
  },
} as const;

export default function Footer({ locale = 'es' }: { locale?: Locale }) {
  const t = T[locale] ?? T.es;
  const link = 'text-cyan-700 hover:text-cyan-900 font-medium transition-colors';
  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="text-sm text-gray-600 flex items-center justify-center md:justify-start gap-2">
              <svg viewBox="0 0 100 100" className="w-5 h-5 inline-block shrink-0" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="footerIris" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#06b6d4" />
                    <stop offset="1" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
                <path d="M6 50 Q50 24 94 50 Q50 76 6 50 Z" stroke="#94a3b8" strokeWidth="4" />
                <circle cx="50" cy="50" r="21" stroke="url(#footerIris)" strokeWidth="6" strokeDasharray="11 8" />
                <circle cx="50" cy="50" r="9" fill="url(#footerIris)" />
              </svg>
              <span>© {new Date().getFullYear()} Observatorio IA México · {t.iniciativa}</span>
            </p>
            <p className="text-xs text-gray-500 mt-1.5 flex items-center justify-center md:justify-start gap-1.5 flex-wrap">
              <span>{t.monitoreo}</span>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={t.rutaProceso} className={link}>{t.proceso}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={locale === 'en' ? '/en/fabrica-ia' : '/fabrica-ia'} className={link}>{locale === 'en' ? 'AI Factory' : 'Fábrica de IA'}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={t.rutaHistorial} className={link}>{t.historial}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={t.rutaAuditoria} className={link}>{t.auditoria}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={t.rutaMetodologia} className={link}>{t.metodologia}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href="/rss.xml" className={link}>{t.rss}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href="/api/export?coleccion=iniciativas&formato=json" className={link}>{t.datosJson}</a>
              <span className="text-gray-300 mx-0.5">·</span>
              <a href={t.rutaPrivacidad} className={link}>{t.privacidad}</a>
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm text-gray-600">
              {t.de}{' '}
              <a href="https://lawgic-pi.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-cyan-700 hover:text-cyan-900 transition-colors">
                Lawgic
              </a>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {t.dirigida}{' '}
              <a href="https://www.linkedin.com/in/aldoricardorodriguez" target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900 transition-colors">
                Aldo Ricardo Rodríguez Cortés
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
