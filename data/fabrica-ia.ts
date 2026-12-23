// Registro editorial de proyectos (no es otra colección de anuncios).
// Cada cambio de etapa o métrica debe tener un hito con fuente oficial.
// Las etapas distinguen las afirmaciones de la autoridad de una comprobación
// independiente. No inferir operación por pertenecer a la Fábrica de IA.
type Text = { es: string; en: string };
const tr = (es: string, en: string): Text => ({ es, en });

export const fabricaAnuncioId = 'Aoq8rFjRaXu9VNcvBjtC';
export const fabricaSources = {
  junio: {
    fecha: '2026-06-18',
    title: tr('Presidencia · Conferencia del 18 de junio de 2026', 'Presidency · Press briefing of 18 June 2026'),
    url: 'https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-18-de-junio-de-2026',
  },
  julio: {
    fecha: '2026-07-28',
    title: tr('Presidencia · Conferencia del 28 de julio de 2026', 'Presidency · Press briefing of 28 July 2026'),
    url: 'https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-28-de-julio-de-2026',
  },
  septiembre: {
    fecha: '2026-09-24',
    title: tr('Presidencia · Conferencia del 24 de septiembre de 2026', 'Presidency · Press briefing of 24 September 2026'),
    url: 'https://www.gob.mx/presidencia/articulos/version-estenografica-conferencia-de-prensa-de-la-presidenta-claudia-sheinbaum-pardo-del-24-de-septiembre-de-2026',
  },
  diciembre: {
    fecha: '2026-12-17',
    title: tr('ATDT · Soluciones para trámites y servicios públicos', 'ATDT · Solutions for public services and procedures'),
    url: 'https://www.gob.mx/atdt/comunicacion/fabrica-de-ia-desarrolla-soluciones-para-facilitar-tramites-y-mejorar-servicios-publicos',
  },
  balance: {
    fecha: null,
    title: tr('ATDT · Fábrica de Inteligencia Artificial', 'ATDT · Artificial Intelligence Factory'),
    url: 'https://www.gob.mx/atdt/comunicacion/fabrica-de-inteligencia-artificial-de-la-atdt-desarrolla-soluciones-para-mejorar-servicios-publicos',
  },
  sep: {
    fecha: '2026-12-16',
    title: tr('SEP y ATDT · Acuerdo para la enseñanza de idiomas', 'SEP and ATDT · Agreement on language teaching'),
    url: 'https://www.gob.mx/sep/prensa/comunicado-conjunto-22-proyectan-sep-y-la-agencia-de-transformacion-digital-plataforma-para-ensenanza-de-idiomas-para-nivel-superior?idiom=es',
  },
  agenda: {
    fecha: null,
    title: tr('ATDT · Agenda 2030 de inteligencia artificial', 'ATDT · Artificial intelligence 2030 agenda'),
    url: 'https://www.gob.mx/atdt/agendas/2030/inteligencia-artificial',
  },
} as const;
type SourceId = keyof typeof fabricaSources;

export type FabricaStage = 'operacion-reportada' | 'desarrollo-reportado' | 'difusion-sin-despliegue';
export const stages: Record<FabricaStage, Text> = {
  'operacion-reportada': tr('Operación reportada', 'Reported operation'),
  'desarrollo-reportado': tr('Desarrollo reportado', 'Reported development'),
  'difusion-sin-despliegue': tr('Despliegue no acreditado', 'Deployment not established'),
};

export interface FabricaProject {
  slug: string;
  title: Text;
  sector: Text;
  institution: Text;
  team: Text;
  stage: FabricaStage;
  summary: Text;
  technology: Text;
  boundary: Text;
  evidence: Text;
  monitor: Text;
  // Fecha del último cotejo editorial de la ficha, no fecha de despliegue.
  reviewedAt: string;
  milestones: { source: SourceId; text: Text }[];
  metrics: { value: Text; label: Text; scope: Text; source: SourceId }[];
  service?: string;
}

const reviewedAt = '2026-12-23';
const atdt = tr('Fábrica de IA · ATDT', 'AI Factory · ATDT');

export const fabricaProjects: readonly FabricaProject[] = [
  {
    slug: 'ventanilla-24-7',
    title: tr('Ventanilla 24/7', 'Ventanilla 24/7'),
    sector: tr('Atención ciudadana', 'Public services'),
    institution: tr('ATDT · portal gob.mx', 'ATDT · gob.mx portal'),
    team: atdt,
    stage: 'operacion-reportada',
    summary: tr('Asistente público que ayuda a localizar trámites, requisitos y servicios en lenguaje natural.', 'Public assistant that helps people find procedures, requirements and services using natural language.'),
    technology: tr('Modelos de lenguaje, búsqueda semántica y recuperación de información; conexión con atención humana 079.', 'Language models, semantic search and retrieval; escalation to 079 human support.'),
    boundary: tr('La orientación no equivale a la conclusión de todos los trámites. El Gobierno mostró la integración de CURP, no la de cada servicio.', 'Guidance does not mean all procedures can be completed in the chat. The government demonstrated CURP integration, not integration of every service.'),
    evidence: tr('Presidencia mostró una demostración en junio y la ATDT describió el servicio en diciembre. No se verificó aquí una conversación ni su exactitud.', 'The Presidency showed a demonstration in June and ATDT described the service in December. A conversation and its accuracy were not independently tested here.'),
    monitor: tr('Número de trámites realmente transaccionales, tasa de resolución, escalamiento humano y precisión de las respuestas.', 'Number of truly transactional procedures, completion rate, human escalation and answer accuracy.'),
    reviewedAt,
    milestones: [
      { source: 'junio', text: tr('Demostración de atención y obtención de CURP; cerca de dos millones de usos reportados.', 'Demonstration of support and CURP retrieval; nearly two million reported uses.') },
      { source: 'diciembre', text: tr('Descripción oficial de búsqueda y recuperación documental, así como enlace con el servicio 079.', 'Official description of document retrieval and the connection to the 079 service.') },
    ],
    metrics: [{ value: tr('≈ 2 millones', '≈ 2 million'), label: tr('usos reportados', 'reported uses'), scope: tr('Cifra acumulada comunicada el 18 de junio; no equivale a usuarios únicos ni trámites resueltos.', 'Cumulative figure reported on 18 June; not equivalent to unique users or completed procedures.'), source: 'junio' }],
    service: 'https://www.gob.mx/',
  },
  {
    slug: 'kuul',
    title: tr('Kúul · Visit México', 'Kúul · Visit Mexico'),
    sector: tr('Turismo', 'Tourism'),
    institution: tr('Portal Visit México', 'Visit Mexico portal'),
    team: atdt,
    stage: 'operacion-reportada',
    summary: tr('Asistente turístico que recomienda destinos, pueblos mágicos y actividades según las preferencias de quien consulta.', 'Tourism assistant suggesting destinations, towns and activities based on user preferences.'),
    technology: tr('Asistente conversacional multilingüe; arquitectura y modelos no especificados en la fuente.', 'Multilingual conversational assistant; architecture and models are not specified in the source.'),
    boundary: tr('Recomendar un destino no implica reservarlo ni garantizar que sus datos estén actualizados.', 'Recommending a destination does not book it or guarantee its information is current.'),
    evidence: tr('La ATDT afirma que el asistente se incorporó al portal. No se probó aquí que responda ni su cobertura lingüística.', 'ATDT says the assistant was added to the portal. Its responses and language coverage were not independently tested here.'),
    monitor: tr('Acceso público, idiomas efectivamente disponibles, fuentes de las recomendaciones y uso del asistente.', 'Public access, available languages, recommendation sources and assistant usage.'),
    reviewedAt,
    milestones: [{ source: 'diciembre', text: tr('ATDT documentó la incorporación del asistente al portal turístico.', 'ATDT documented the assistant’s addition to the tourism portal.') }],
    metrics: [],
    service: 'https://visitmexico.com/',
  },
  {
    slug: 'riesgo-fiscal',
    title: tr('Modelo de riesgo fiscal', 'Tax risk model'),
    sector: tr('Fiscalización', 'Tax enforcement'),
    institution: tr('SAT · autoridades fiscales', 'SAT · tax authorities'),
    team: atdt,
    stage: 'desarrollo-reportado',
    summary: tr('Busca relaciones, inconsistencias y patrones anómalos que puedan orientar una revisión fiscal; incluye el trabajo de detección de factureras.', 'Looks for relationships, inconsistencies and unusual patterns that may guide tax reviews, including work on invoice fraud detection.'),
    technology: tr('Algoritmos de búsqueda de patrones; detalles técnicos y umbrales no publicados en las fuentes consultadas.', 'Pattern-search algorithms; technical details and thresholds are not published in the reviewed sources.'),
    boundary: tr('Una señal de riesgo no acredita una infracción ni sustituye la verificación de la autoridad.', 'A risk signal does not establish a violation or replace verification by the competent authority.'),
    evidence: tr('En septiembre se informó trabajo en curso con el SAT; en diciembre se describió un modelo analítico. No se acreditó su uso operativo en auditorías.', 'In September, work with SAT was reported as ongoing; in December an analytical model was described. Operational use in audits was not established.'),
    monitor: tr('Puesta en producción confirmada por el SAT, alcance, falsos positivos, revisión humana y procedimientos de impugnación.', 'Production use confirmed by SAT, scope, false positives, human review and challenge procedures.'),
    reviewedAt,
    milestones: [
      { source: 'septiembre', text: tr('Se comunicó trabajo con el SAT en un modelo de detección de factureras.', 'Work with SAT on invoice-fraud detection was announced.') },
      { source: 'diciembre', text: tr('ATDT explicó el modelo analítico para identificar posibles riesgos fiscales.', 'ATDT described the analytical model for identifying potential tax risks.') },
    ],
    metrics: [],
  },
  {
    slug: 'immex',
    title: tr('Detección de riesgos en IMMEX', 'IMMEX risk detection'),
    sector: tr('Comercio exterior', 'Foreign trade'),
    institution: tr('Autoridades competentes · programa IMMEX', 'Competent authorities · IMMEX programme'),
    team: atdt,
    stage: 'desarrollo-reportado',
    summary: tr('Identifica comportamientos atípicos de empresas vinculadas al programa de manufactura y exportación.', 'Identifies unusual behaviour among companies participating in the manufacturing and export programme.'),
    technology: tr('Aprendizaje automático no supervisado, según la ATDT.', 'Unsupervised machine learning, according to ATDT.'),
    boundary: tr('Las alertas son auxiliares; no sustituyen facultades de revisión ni determinan responsabilidad.', 'Alerts are auxiliary; they do not replace review powers or determine liability.'),
    evidence: tr('ATDT informó el desarrollo del modelo. Sigue sin acreditarse públicamente su despliegue, cobertura o validación.', 'ATDT reported development of the model. Deployment, coverage and validation remain publicly unestablished.'),
    monitor: tr('Autoridad usuaria, fecha de operación, cobertura de empresas, calidad de alertas y controles humanos.', 'Using authority, operational date, company coverage, alert quality and human controls.'),
    reviewedAt,
    milestones: [{ source: 'diciembre', text: tr('ATDT describió un modelo especializado para empresas IMMEX.', 'ATDT described a specialised model for IMMEX companies.') }],
    metrics: [],
  },
  {
    slug: 'impi-patentes',
    title: tr('IMPI · OCR y clasificación de patentes', 'IMPI · OCR and patent classification'),
    sector: tr('Propiedad industrial', 'Industrial property'),
    institution: tr('Instituto Mexicano de la Propiedad Industrial (IMPI)', 'Mexican Institute of Industrial Property (IMPI)'),
    team: atdt,
    stage: 'desarrollo-reportado',
    summary: tr('Procesa y organiza documentos de patentes para facilitar tareas de análisis y revisión de los examinadores.', 'Processes and organises patent documents to support examiners’ analysis and review.'),
    technology: tr('Reconocimiento óptico de caracteres (OCR) y clasificación documental.', 'Optical character recognition (OCR) and document classification.'),
    boundary: tr('La herramienta no otorga patentes ni sustituye la decisión del IMPI.', 'The tool does not grant patents or replace IMPI’s decisions.'),
    evidence: tr('Presidencia informó el trabajo en septiembre y ATDT describió la plataforma desarrollada en diciembre. No se verificó el uso por examinadores ni la reducción de plazos atribuible a ella.', 'The Presidency reported the work in September and ATDT described the developed platform in December. Examiner usage and any attributable reduction in processing time were not verified.'),
    monitor: tr('Evidencia del IMPI sobre despliegue y expedientes procesados, precisión de clasificación y tiempos comparables antes/después.', 'Evidence from IMPI on deployment and files processed, classification accuracy and comparable processing times before and after.'),
    reviewedAt,
    milestones: [
      { source: 'septiembre', text: tr('Presidencia informó trabajo coordinado con el IMPI y la Secretaría de Economía.', 'The Presidency reported coordinated work with IMPI and the Ministry of Economy.') },
      { source: 'diciembre', text: tr('ATDT precisó que la solución realiza OCR y clasificación y no decide el otorgamiento.', 'ATDT specified that the solution performs OCR and classification and does not decide grant outcomes.') },
    ],
    metrics: [],
  },
  {
    slug: 'semaforo-aduanal',
    title: tr('Semáforo aduanal inteligente', 'Intelligent customs routing'),
    sector: tr('Aduanas', 'Customs'),
    institution: tr('Autoridades aduaneras', 'Customs authorities'),
    team: atdt,
    stage: 'operacion-reportada',
    summary: tr('Modelo de riesgo para apoyar la asignación de inspecciones en aduanas.', 'Risk model designed to support inspection allocation at customs.'),
    technology: tr('Evaluación de riesgo según historial de cumplimiento y capacidad de inspección, descrita en la agenda ATDT.', 'Risk assessment based on compliance history and inspection capacity, as described in the ATDT agenda.'),
    boundary: tr('El modelo no acredita por sí mismo contrabando o incumplimiento; no se publican aquí reglas de selección ni umbrales.', 'The model alone does not establish smuggling or non-compliance; selection rules and thresholds are not disclosed here.'),
    evidence: tr('En julio el titular de ATDT declaró que el algoritmo estaba en uso y afirmó mayor precisión, sin cifras comparables. No se verificó aquí la cobertura ni la precisión.', 'In July the head of ATDT reported that the algorithm was in use and claimed greater accuracy without comparable figures. Coverage and accuracy were not independently verified.'),
    monitor: tr('Confirmación de despliegue por autoridades aduaneras, aduanas cubiertas, volumen de inspecciones y evaluación de efectividad.', 'Deployment confirmation from customs authorities, sites covered, inspection volume and effectiveness evaluation.'),
    reviewedAt,
    milestones: [
      { source: 'julio', text: tr('ATDT afirmó que el algoritmo se utilizaba; no cuantificó su precisión.', 'ATDT stated the algorithm was in use; it did not quantify accuracy.') },
      { source: 'septiembre', text: tr('Presentación del nuevo semáforo como modelo de riesgo.', 'The new routing system was presented as a risk model.') },
      { source: 'agenda', text: tr('Agenda de IA describe asignación de inspecciones conforme a riesgo y capacidad.', 'The AI agenda describes risk- and capacity-based inspection allocation.') },
    ],
    metrics: [],
  },
  {
    slug: 'saberes-mx',
    title: tr('SaberesMX · Inglés interactivo con IA', 'SaberesMX · Interactive English with AI'),
    sector: tr('Educación superior', 'Higher education'),
    institution: tr('SEP · ATDT · Infotec · instituciones de educación superior', 'SEP · ATDT · Infotec · higher education institutions'),
    team: tr('Fábrica de IA de Infotec, en colaboración con ATDT y SEP', 'Infotec AI Factory, working with ATDT and SEP'),
    stage: 'desarrollo-reportado',
    summary: tr('Curso abierto de inglés con IA previsto para SaberesMX, en el marco de una plataforma pública de aprendizaje de idiomas.', 'Open AI-assisted English course planned for SaberesMX, as part of a public language-learning platform.'),
    technology: tr('Contenido interactivo y posibles evaluaciones diseñados con equipos técnicos y educativos; modelo específico no publicado.', 'Interactive content and possible assessments designed with technical and educational teams; specific model not published.'),
    boundary: tr('La población registrada en SaberesMX no es el número de alumnos de este curso. El convenio no acredita un lanzamiento público.', 'SaberesMX registrations are not enrolments in this course. The agreement does not establish a public launch.'),
    evidence: tr('El comunicado del 16 de diciembre atribuye el desarrollo de la solución a la Fábrica de IA de Infotec y documenta la alianza. No se verificó fecha de acceso al curso.', 'The 16 December statement attributes development to the Infotec AI Factory and documents the partnership. The course access date was not verified.'),
    monitor: tr('Publicación y accesibilidad del curso, inscripciones específicas, evaluaciones y resultados de aprendizaje.', 'Course publication and accessibility, course-specific enrolments, assessments and learning outcomes.'),
    reviewedAt,
    milestones: [{ source: 'sep', text: tr('Firma del acuerdo de colaboración para idiomas; se identifica inglés como primera etapa.', 'Language-learning collaboration agreement signed; English identified as the first phase.') }],
    metrics: [],
  },
];

export function fabricaProject(slug: string) {
  return fabricaProjects.find(project => project.slug === slug);
}

export function fabricaPath(lang: 'es' | 'en', slug?: string) {
  return `${lang === 'en' ? '/en' : ''}/fabrica-ia${slug ? '/' + slug : ''}`;
}

export function fabricaDate(value: string, lang: 'es' | 'en') {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-MX', {
    dateStyle: 'medium', timeZone: 'UTC',
  }).format(new Date(value + 'T00:00:00Z'));
}
