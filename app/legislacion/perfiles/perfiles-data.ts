export type Lang = 'es' | 'en';
export type Copy = [string, string];
export type Step = 'impulsa' | 'orienta' | 'condiciona' | 'prohibe';
export const steps = [
  { id: 'impulsa', name: ['Impulsa','Promotes'], detail: ['Incentivos, investigación y adopción.','Incentives, research and adoption.'] },
  { id: 'orienta', name: ['Orienta','Guides'], detail: ['Guías, pruebas o recomendaciones.','Guidance, testing or recommendations.'] },
  { id: 'condiciona', name: ['Condiciona','Sets conditions'], detail: ['Autoriza solo si se cumplen requisitos.','Allows use if requirements are met.'] },
  { id: 'prohibe', name: ['Prohíbe','Prohibits'], detail: ['Veta un uso o una conducta concreta.','Bars a specific use or conduct.'] },
] satisfies { id: Step; name: Copy; detail: Copy }[];

type Evidence = { label: Copy; detail: Copy; url?: string };
export const regionFlags = {
  MX: '🇲🇽', JP: '🇯🇵', SG: '🇸🇬', UE: '🇪🇺', US: '🇺🇸', BR: '🇧🇷',
} as const;

export type Profile = {
  id: string; group: 'mx' | 'ref'; code: keyof typeof regionFlags; region: Copy;
  name: Copy; status: Copy; scope: Copy; timing: Copy;
  source: { label: string; url: string };
  measures: Partial<Record<Step, Evidence>>;
  secondary?: Evidence[];
};

export const profiles: Profile[] = [
  {
    id: 'mx-ley', group: 'mx', code: 'MX', region: ['México · Senado','Mexico · Senate'],
    name: ['Ley General de IA','General AI bill'], status: ['Iniciativa turnada','Bill referred to committees'],
    scope: ['Marco general','General framework'], timing: ['Objetivos verificados; medidas por cotejar','Objectives verified; measures pending review'],
    source: { label: 'Gaceta 165643 · 10 dic 2026', url: 'https://www.senado.gob.mx/66/gaceta_del_senado/documento/165643' },
    measures: { impulsa: { label: ['Sinopsis oficial · fomento','Official synopsis · promotion'], detail: ['La sinopsis del SIL identifica la innovación nacional y la soberanía digital como objetivos. Esta marca refleja un objetivo declarado, no un incentivo concreto verificado.','The official synopsis lists national innovation and digital sovereignty as objectives. This marker denotes a stated objective, not a verified incentive.'], url: 'https://sil.gobernacion.gob.mx/Reportes/Sesion/ResultadoSesiones2.php?Camara=2&Cve_Leg=66&Fec_fin=31%2F08%2F2027&Fec_ini=29%2F08%2F2024' } },
    secondary: [{ label: ['Organiza quién regula','Organizes who regulates'], detail: ['La sinopsis propone gobernanza con participación federal, estatal, municipal y de otros sectores. No se usa el borrador de abril para clasificar el proyecto de diciembre.','The synopsis proposes governance involving federal, state and municipal bodies and other sectors. The April draft is not used to classify the December bill.'] }],
  },
  {
    id: 'mx-inventario', group: 'mx', code: 'MX', region: ['México · Senado','Mexico · Senate'],
    name: ['Inventario público de sistemas de IA','Public inventory of AI systems'], status: ['Exhorto propuesto','Proposed nonbinding request'],
    scope: ['Administración pública federal','Federal public administration'], timing: ['Transparencia sobre el uso','Transparency about use'],
    source: { label: 'SIL · 8 dic 2026', url: 'https://sil.gobernacion.gob.mx/Reportes/Sesion/ResultadoSesiones2.php?Camara=2&CveSesion=5222411&Cve_Leg=66&Fec_fin=31%2F08%2F2027&Origen=BS' },
    measures: { orienta: { label: ['Punto de acuerdo · inventario','Resolution proposal · inventory'], detail: ['Exhorta a documentar y publicar los sistemas federales de IA y decisión automatizada. No crea por sí mismo un deber legal ni confirma que el inventario exista.','Asks agencies to document and publish federal AI and automated decision systems. It does not itself impose a legal duty or establish that an inventory exists.'] } },
  },
  {
    id: 'mx-73', group: 'mx', code: 'MX', region: ['México · Diputados','Mexico · Chamber of Deputies'],
    name: ['Facultades del Congreso · artículo 73','Congressional powers · article 73'], status: ['Iniciativa constitucional','Constitutional bill'],
    scope: ['Facultades legislativas federales','Federal legislative powers'], timing: ['No regula una conducta','Does not regulate specific conduct'],
    source: { label: 'SIL 5236152 · 15 dic 2026', url: 'https://sil.gobernacion.gob.mx/Archivos/Documentos/2026/12/asun_5236152_20261215_1797469587.pdf#page=1' },
    measures: {},
    secondary: [{ label: ['Organiza quién regula','Organizes who regulates'], detail: ['Propone facultar al Congreso para legislar sobre IA. Dar competencia no es lo mismo que imponer obligaciones o prohibiciones a usuarios o empresas.','Proposes empowering Congress to legislate on AI. Granting authority is not the same as imposing duties or bans on users or companies.'] }],
  },
  {
    id: 'jp', group: 'ref', code: 'JP', region: ['Japón','Japan'],
    name: ['Ley de fomento de IA','AI promotion act'], status: ['Ley','Enacted law'],
    scope: ['Estrategia y adopción','Strategy and adoption'], timing: ['Fomento y coordinación','Promotion and coordination'],
    source: { label: 'Cabinet Office · AI Act', url: 'https://www8.cao.go.jp/cstp/ai/ai_hou_gaiyou_en.pdf#page=1' },
    measures: { impulsa: { label: ['Ley de IA · plan básico','AI Act · Basic Plan'], detail: ['Organiza un plan nacional para promover la investigación, el desarrollo y el uso de IA.','Establishes a national plan to promote AI research, development and use.'] } },
    secondary: [{ label: ['Organiza quién regula','Organizes who regulates'], detail: ['Prevé una sede de estrategia de IA para coordinar la política gubernamental.','Establishes an AI strategy headquarters to coordinate government policy.'] }],
  },
  {
    id: 'sg', group: 'ref', code: 'SG', region: ['Singapur','Singapore'],
    name: ['AI Verify','AI Verify'], status: ['Herramienta técnica','Technical toolkit'],
    scope: ['Organizaciones que usan IA','Organizations using AI'], timing: ['Evaluación preventiva','Preventive evaluation'],
    source: { label: 'IMDA · AI Verify', url: 'https://www.imda.gov.sg/-/media/imda/files/news-and-events/media-room/media-releases/2023/06/7-jun---ai-annoucements---annex-a.pdf#page=1' },
    measures: { orienta: { label: ['IMDA · marco de pruebas','IMDA · testing framework'], detail: ['Ofrece pruebas y controles de proceso para evaluar sistemas con criterios de gobernanza. No es una prohibición ni una ley.','Offers standardized tests and process checks for governance evaluation. It is neither a ban nor a law.'] } },
  },
  {
    id: 'ue', group: 'ref', code: 'UE', region: ['Unión Europea','European Union'],
    name: ['AI Act','AI Act'], status: ['Reglamento · aplicación por fases','Regulation · phased application'],
    scope: ['Marco general basado en riesgo','General risk-based framework'], timing: ['Prevención y supervisión','Prevention and oversight'],
    source: { label: 'Comisión Europea · AI Act', url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' },
    measures: {
      impulsa: { label: ['Art. 57 · sandboxes regulatorios','Art. 57 · regulatory sandboxes'], detail: ['Prevé entornos supervisados para probar proyectos innovadores. La misma norma fomenta innovación y restringe usos.','Provides supervised environments to test innovative projects. The same regulation promotes innovation and restricts uses.'], url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj#art_57' },
      condiciona: { label: ['Arts. 9–15 · alto riesgo','Arts. 9–15 · high risk'], detail: ['Los sistemas de alto riesgo están sujetos a requisitos como gestión de riesgos, documentación y supervisión humana.','High-risk systems are subject to requirements including risk management, documentation and human oversight.'], url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj#art_9' },
      prohibe: { label: ['Art. 5 · prácticas prohibidas','Art. 5 · prohibited practices'], detail: ['Prohíbe determinadas prácticas, como ciertas modalidades de puntuación social; no prohíbe la IA en general.','Bans particular practices, including certain forms of social scoring, not AI in general.'], url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj#art_5' },
    },
    secondary: [{ label: ['Prevé sanciones','Provides penalties'], detail: ['El artículo 99 distingue las sanciones de las reglas de conducta.','Article 99 distinguishes penalties from conduct rules.'], url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj#art_99' }],
  },
  {
    id: 'us', group: 'ref', code: 'US', region: ['EE. UU. · Federal','US · Federal'],
    name: ['TAKE IT DOWN Act','TAKE IT DOWN Act'], status: ['Ley federal','Federal law'],
    scope: ['Imágenes íntimas sin consentimiento','Nonconsensual intimate images'], timing: ['Prevención y retiro tras difusión','Prevention and removal after publication'],
    source: { label: 'Public Law 119–12 · GovInfo', url: 'https://www.govinfo.gov/content/pkg/PLAW-119publ12/pdf/PLAW-119publ12.pdf' },
    measures: { prohibe: { label: ['Sección 2 · difusión','Section 2 · publication'], detail: ['Prohíbe supuestos de difusión de imágenes íntimas sin consentimiento, incluidas ciertas falsificaciones digitales. No prohíbe todos los deepfakes.','Prohibits specified publication of nonconsensual intimate images, including certain digital forgeries. It does not ban all deepfakes.'] } },
    secondary: [{ label: ['Prevé sanciones y retiro','Provides penalties and removal'], detail: ['La sección 2 prevé penas; la sección 3 exige un proceso de aviso y retiro a plataformas cubiertas.','Section 2 provides penalties; section 3 requires covered platforms to provide a notice and removal process.'] }],
  },
  {
    id: 'br', group: 'ref', code: 'BR', region: ['Brasil','Brazil'],
    name: ['Marco brasileño de IA · PL 2338/2023','Brazilian AI framework · PL 2338/2023'], status: ['Proyecto en trámite','Bill under consideration'],
    scope: ['Marco general propuesto','Proposed general framework'], timing: ['Fomento y gestión de riesgos','Promotion and risk management'],
    source: { label: 'Câmara dos Deputados · PL 2338/2023', url: 'https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262' },
    measures: {
      impulsa: { label: ['PL 2338/2023 · fomento','PL 2338/2023 · promotion'], detail: ['El proyecto presentado a la Cámara combina fomento y desarrollo con reglas para un uso responsable de la IA. No es ley vigente.','The bill sent to the Chamber combines promotion and development with rules for responsible AI use. It is not enacted law.'] },
      condiciona: { label: ['PL 2338/2023 · gestión de riesgos','PL 2338/2023 · risk management'], detail: ['El régimen propuesto aborda la clasificación y gestión de riesgos. La marca describe la propuesta, no una obligación vigente.','The proposed framework addresses risk classification and management. This marks a proposal, not an active duty.'], url: 'https://ia.tcu.gov.br/ia-no-mundo.html' },
    },
  },
];
