import type { CasoIA, Criterio, Documento } from '../types/casos-ia';

const sjf = 'https://www.scjn.gob.mx/sites/default/files/comunicacion_digital/2026-12/Tesis_publicacion_semanal_11_12_2026.pdf';
const tep = 'https://www.te.gob.mx/sentenciasHTML/convertir/expediente/';
const regional = 'Sala Regional Especializada del TEPJF';
const superior = 'Sala Superior del TEPJF';
const colegiado = 'Primer Tribunal Colegiado en Materia Penal del Segundo Circuito';

function tesis(registro: string, clave: string, rubro: string, texto: string, reglasPrincipales: string[], alcance: string): Criterio {
  return {
    tiene: true, tipo: 'tesis_aislada', clave, registro, epoca: 'Duodécima', instanciaEmisora: colegiado,
    materia: 'Común', rubro, texto, reglasPrincipales, alcance, fechaResolucion: '2026-03-10',
    fechaPublicacion: '2026-12-11', expedienteOrigen: 'Amparo directo 241/2025',
    publicacion: 'Semanario Judicial de la Federación, 11 de diciembre de 2026',
    relevancia: 'Delimita un uso auxiliar de la IA que no traslada al sistema la responsabilidad judicial.',
    casosAplicables: 'Procesos jurisdiccionales en que se utilice IA como apoyo para hacer accesible una resolución.',
    implicaciones: 'La decisión y la validación corresponden al órgano jurisdiccional.',
  };
}

const transparencia = tesis(
  '2033106', 'II.1o.P.3 K (12a.)', 'Transparencia judicial en el uso de inteligencia artificial generativa',
  'La persona juzgadora debe declarar el uso de IA en la resolución, precisar en qué fase intervino y exponer su finalidad, el marco ético y la metodología. El tribunal debe revisar, validar y, cuando sea necesario, corregir el resultado.',
  ['Identificar la fase en la que se utilizó la herramienta.', 'Explicar las razones y la metodología aplicada.', 'Dejar constancia de la revisión y validación judicial.'],
  'Tesis aislada. No permite sustituir la deliberación ni transferir responsabilidad al sistema.',
);
const accesibilidad = tesis(
  '2033107', 'II.1o.P.2 K (12a.)', 'IA auxiliar para versiones auditivas de resoluciones judiciales',
  'El tribunal consideró viable usar IA generativa para realizar una adaptación comunicativa accesible de un fallo ya adoptado, siempre que no cambie su sentido, alcance o efectos y se declare el uso en la resolución.',
  ['La decisión debe estar íntegramente adoptada antes de la adaptación.', 'La versión accesible no altera los efectos del fallo.', 'Se declara el uso y se protege la información personal reservada.'],
  'Tesis aislada sobre accesibilidad comunicacional, no autorización para decidir o redactar el fallo con IA.',
);

type Alta = Pick<CasoIA, 'id'|'nombre'|'expedienteActual'|'tribunalActual'|'materia'|'temaIA'|'resumen'|'elementoIA'> & {
  fecha: string;
  fechaReferencia?: string;
  docs: Documento[];
  resultado: string;
  criterios?: Criterio[];
};

function alta(a: Alta): CasoIA {
  const { fecha, fechaReferencia, docs, resultado, criterios, ...base } = a;
  return {
    ...base, estado: 'resuelto', fechaReferencia: fechaReferencia ?? fecha, fechaRegistroEditorial: '2026-12-11',
    partes: { actor: '', demandado: '' },
    trayectoria: [{
      orden: 1, tribunal: a.tribunalActual, ubicacion: '', expediente: a.expedienteActual,
      tipo: a.materia === 'electoral' ? 'Asunto electoral' : 'Amparo directo',
      fechaIngreso: '', fechaResolucion: fecha, estado: 'resuelto', sentido: resultado,
    }],
    ...(criterios?.length ? { criterio: criterios[0], criterios } : {}),
    documentos: docs, fuentes: docs.map(({ titulo, url }) => ({ titulo, url })),
  };
}

const rompehielosUrl = 'https://aldoricardo.com/Legal-IA-Lab/Rompehielos-Indautor-Obras-generadas-con-IA';
const rompeDocs = 'https://aldoricardo.com/assets/legal-lab/docs/';
const tfja = 'Sala Especializada en Materia de Propiedad Intelectual del TFJA';
const fichaAvatar = 'https://www.observatorio-ia-mexico.com/casos-ia/yZmMwc4LtTSwjxirJLuZ';

type Rompe = {
  docket: '558' | '566'; tribunal: string; herramienta: string; instrucciones: string;
  juicio: string; sentencia: string; auto: string; driveId: string; folio: string;
};
function rompehielos(r: Rompe): CasoIA {
  const expediente = `Amparo directo ${r.docket}/2026`;
  const sentencia: Documento = { titulo: `Sentencia TFJA · ${r.juicio}`, tipo: 'sentencia', url: `https://drive.google.com/file/d/${r.driveId}/view` };
  const auto: Documento = { titulo: `Auto admisorio · ${r.docket}/2026`, tipo: 'amparo', url: rompeDocs + `expediente/amparo-${r.docket}-auto-admisorio-${r.folio}.pdf` };
  const otro = r.docket === '558' ? '566' : '558';
  const docs: Documento[] = [
    sentencia, auto,
    { titulo: 'SCJN · Proyecto de AD 6/2025', tipo: 'otro', url: 'https://www.scjn.gob.mx/sites/default/files/listas/documento_dos/2025-06/AD%206-2025_0.pdf' },
    { titulo: 'SCJN · Sentencia firmada de AD 6/2025', tipo: 'sentencia', url: 'https://www2.scjn.gob.mx/juridica/engroses/2/2025/1/2_346361_7265_firmado.pdf' },
  ];
  return {
    id: `ad-${r.docket}-2026-rompehielos`, nombre: `Rompehielos: autoría humana con ${r.herramienta}`,
    expedienteActual: expediente, tribunalActual: r.tribunal, estado: 'en_proceso',
    materia: 'amparo', temaIA: 'propiedad_intelectual',
    fechaReferencia: r.auto, fechaRegistroEditorial: '2026-12-11',
    partes: { actor: 'Aldo Ricardo Rodríguez Cortés', demandado: tfja },
    resumen: `INDAUTOR desechó la solicitud de registro de una imagen creada con ${r.herramienta}. El TFJA confirmó el desechamiento en el juicio ${r.juicio}. El tribunal colegiado admitió el amparo directo. No se ha verificado una resolución de fondo del amparo ni un acuerdo de la SCJN que ejerza la atracción.`,
    hechos: 'La defensa cuestiona que el TFJA reprodujera pasajes del proyecto del amparo directo 6/2025 como si fueran de la sentencia firmada. El pasaje sobre repetición e intentos reiterativos puede cotejarse en los documentos enlazados. No hay evidencia de que el TFJA haya usado IA para redactar la sentencia.',
    elementoIA: `La imagen en disputa se generó con ${r.herramienta} mediante ${r.instrucciones}. La persona solicitante reclama su propia autoría, no la de la herramienta. La imagen que acompaña esta ficha es la obra en litigio, tomada del expediente público del Legal AI Lab.`,
    trayectoria: [
      { orden: 1, tribunal: tfja, ubicacion: 'Ciudad de México', expediente: r.juicio, tipo: 'Juicio de nulidad', fechaIngreso: '', fechaResolucion: r.sentencia, estado: 'resuelto', sentido: 'Se reconoció la validez del desechamiento de la solicitud.', documentos: [sentencia] },
      { orden: 2, tribunal: r.tribunal, ubicacion: 'Ciudad de México', expediente, tipo: 'Amparo directo', fechaIngreso: r.auto, estado: 'en_proceso', sentido: 'Demanda admitida. No se ha verificado sentencia de fondo.', documentos: [auto] },
    ],
    documentos: docs,
    fuentes: [
      { titulo: 'Rompehielos · Legal AI Lab', url: rompehielosUrl, medio: 'Expediente público de la parte quejosa, que dirige el Observatorio' },
      { titulo: 'Columna de la parte quejosa · Nexos', url: 'https://eljuegodelacorte.nexos.com.mx/cuando-el-tribunal-alucina-y-el-magistrado-cita-criterios-inexistentes/' },
      { titulo: `Asunto relacionado · AD ${otro}/2026`, url: `https://www.observatorio-ia-mexico.com/casos-ia/ad-${otro}-2026-rompehielos` },
      { titulo: 'Caso distinto citado por el TFJA · Avatar Virtual, AD 6/2025', url: fichaAvatar },
    ],
  };
}

export const casosEditoriales: readonly CasoIA[] = [
  alta({
    id: 'ad-241-2025-ia-accesibilidad', nombre: 'IA para una sentencia en audio: accesibilidad y transparencia',
    expedienteActual: 'Amparo directo 241/2025', tribunalActual: colegiado, materia: 'amparo', temaIA: 'herramientas_jurisdiccionales',
    fecha: '2026-03-10', fechaReferencia: '2026-12-11',
    resumen: 'El tribunal utilizó IA generativa para convertir en audio la versión de lectura fácil de una ejecutoria ya decidida. Publicó dos tesis aisladas: una sobre accesibilidad y otra sobre el deber de informar y verificar ese uso.',
    elementoIA: 'El apoyo se limitó a la adaptación comunicativa, con revisión del órgano colegiado y sin introducir datos personales legalmente reservados. No se delegó la decisión judicial.',
    resultado: 'Se publicaron dos tesis aisladas del mismo expediente el 11 de diciembre de 2026.',
    docs: [
      { titulo: 'Semanario: transparencia y revisión judicial (2033106)', tipo: 'tesis', url: sjf+'#page=72' },
      { titulo: 'Semanario: versión auditiva y accesibilidad (2033107)', tipo: 'tesis', url: sjf+'#page=74' },
    ],
    criterios: [transparencia, accesibilidad],
  }),
  alta({
    id: 'sx-jg-200-2025', nombre: 'Citas jurisprudenciales inexistentes en un escrito electoral',
    expedienteActual: 'SX-JG-200/2025', tribunalActual: 'Sala Regional Xalapa del TEPJF',
    materia: 'electoral', temaIA: 'etica_judicial', fecha: '2025-12-23',
    resumen: 'Sala Xalapa comprobó que varias sentencias citadas no contenían los criterios invocados. Conminó al partido a conducirse de buena fe y confirmó la resolución en lo impugnado.',
    elementoIA: 'El tribunal advirtió que la IA puede generar citas inexistentes y que las partes deben verificarlas sin importar su fuente. No estableció que el partido hubiera usado IA.',
    resultado: 'Se confirmó la sentencia impugnada en lo controvertido; se conminó al partido a conducirse de buena fe.',
    docs: [{ titulo: 'Sentencia de Sala Xalapa — SX-JG-200/2025', tipo: 'sentencia', url: tep+'SX-JG-0200-2025-' }],
    criterios: [{
      tiene: true,
      tipo: 'sentencia_electoral',
      registro: 'No aplica',
      epoca: 'TEPJF',
      instanciaEmisora: 'Sala Regional Xalapa del TEPJF',
      materia: 'Electoral',
      rubro: 'Deber de buena fe procesal y verificación de citas jurisprudenciales ante riesgo de alucinaciones de IA',
      texto: 'Las partes tienen el deber de verificar la existencia y contenido real de los precedentes invocados en sus escritos, con independencia de si se emplearon o no herramientas de inteligencia artificial.',
      fechaResolucion: '2025-12-23',
      expedienteOrigen: 'SX-JG-200/2025',
      reglasPrincipales: [
        'Citar criterios inexistentes o alterados contraviene la buena fe procesal.',
        'La responsabilidad de verificar cada precedente recae siempre en la parte promovente.',
        'La conminación judicial procede sin necesidad de probar el uso de una herramienta específica de IA.',
      ],
      alcance: 'Resolución de Sala Regional Xalapa; estándar relevante de ética procesal en litigio electoral.',
      relevancia: 'Primer precedente electoral documentado que aborda citas inexistentes vinculadas al riesgo de IA generativa.',
      casosAplicables: 'Escritos de demanda, impugnación o alegatos en materia electoral.',
      implicaciones: 'Los litigantes deben auditar toda cita jurisprudencial antes de presentarla ante órganos jurisdiccionales.',
    }],
  }),
  alta({
    id: 'sup-rep-893-2024', nombre: 'Verificación de imágenes sintéticas de menores en propaganda',
    expedienteActual: 'SUP-REP-893/2024', tribunalActual: superior, materia: 'electoral', temaIA: 'deepfakes', fecha: '2024-09-04',
    resumen: 'En los recursos SUP-REP-893/2024 y SUP-REP-900/2024 acumulados, la Sala Superior revisó la SRE-PSC-369/2024 y ordenó al INE incorporar mecanismos de verificación para imágenes de menores generadas, editadas o modificadas con IA.',
    elementoIA: 'La resolución distingue imágenes sintéticas y el uso de la imagen de personas reales identificables. La revisión de los lineamientos expedidos en cumplimiento se documenta en SUP-RAP-214/2026.',
    resultado: 'Se revocó la resolución en los términos de la ejecutoria y se vinculó al INE a modificar los lineamientos.',
    docs: [
      { titulo: 'Sentencia de Sala Superior — SUP-REP-893/2024 y acumulado', tipo: 'sentencia', url: 'https://www.te.gob.mx/portal/media/SentenciasN/pdf/superior/SUP-REP-0893-2024.pdf' },
      { titulo: 'Seguimiento: SUP-RAP-214/2026', tipo: 'otro', url: 'https://www.observatorio-ia-mexico.com/casos-ia/sup-rap-214-2026' },
    ],
    criterios: [{
      tiene: true,
      tipo: 'sentencia_electoral',
      registro: 'No aplica',
      epoca: 'TEPJF',
      instanciaEmisora: superior,
      materia: 'Electoral',
      rubro: 'Obligación del INE de establecer verificación para imágenes de menores generadas o modificadas con IA en propaganda',
      texto: 'La Sala Superior vinculó al Instituto Nacional Electoral a adecuar sus lineamientos de protección de niñas, niños y adolescentes para distinguir y verificar imágenes sintéticas o manipuladas con IA frente a imágenes de menores reales identificables.',
      fechaResolucion: '2024-09-04',
      expedienteOrigen: 'SUP-REP-893/2024 y SUP-REP-900/2024 acumulados',
      reglasPrincipales: [
        'Debe distinguirse la imagen de personas menores reales identificables de imágenes íntegramente sintéticas.',
        'La autoridad administrativa electoral debe contar con reglas de verificación técnica ante propaganda con IA.',
      ],
      alcance: 'Sentencia de Sala Superior vinculante para el INE en la emisión de lineamientos.',
      relevancia: 'Detonó la actualización normativa del INE sobre propaganda electoral con IA y protección de menores.',
      casosAplicables: 'Procedimientos especiales sancionadores por propaganda electoral con menores e IA.',
      implicaciones: 'Partidos y candidaturas deben acreditar el origen de imágenes con apariencia de menores y cumplir lineamientos del INE.',
    }],
  }),
  alta({
    id: 'sre-psl-19-2025', nombre: 'Imágenes sintéticas sin aviso en la elección judicial',
    expedienteActual: 'SRE-PSL-19/2025', tribunalActual: regional, materia: 'electoral', temaIA: 'deepfakes', fecha: '2025-08-25',
    resumen: 'La Sala no tuvo por vulnerado el interés superior de la niñez en la imagen que trató como sintética. Sí impuso amonestaciones por incumplir las reglas de propaganda aplicables a la elección judicial.',
    elementoIA: 'El caso distingue la afectación a una persona real de las obligaciones de transparencia de la propaganda. Un voto razonado cuestionó si la investigación corroboró suficientemente el origen artificial.',
    resultado: 'No se acreditó vulneración al interés superior de la niñez; sí incumplimiento de las reglas y se impusieron amonestaciones públicas.',
    docs: [{ titulo: 'Sentencia de Sala Especializada — SRE-PSL-19/2025', tipo: 'sentencia', url: tep+'SRE-PSL-0019-2025-' }],
    criterios: [{
      tiene: true,
      tipo: 'sentencia_electoral',
      registro: 'No aplica',
      epoca: 'TEPJF',
      instanciaEmisora: regional,
      materia: 'Electoral',
      rubro: 'Separación entre daño a menores reales y deber de transparencia en propaganda sintética',
      texto: 'Aun cuando una imagen tratada como sintética no vulnera la identidad de una persona menor real específica, su difusión sigue sujeta a las reglas de propaganda y avisos aplicables a la elección.',
      fechaResolucion: '2025-08-25',
      expedienteOrigen: 'SRE-PSL-19/2025',
      reglasPrincipales: [
        'La ausencia de una persona real identificable descarta afectación directa a derechos de imagen individual, pero no exime del cumplimiento de reglas de propaganda.',
        'Se requiere diligencia probatoria suficiente para confirmar el origen artificial de una imagen.',
      ],
      alcance: 'Sentencia de Sala Regional Especializada en el proceso de elección judicial.',
      relevancia: 'Define límites entre protección de la niñez y obligaciones de etiquetado/propaganda con IA.',
      casosAplicables: 'Campañas electorales que emplean imágenes sintéticas.',
      implicaciones: 'Usar imágenes generadas por IA en propaganda sin cumplir reglas de difusión puede ameritar sanción administrativa.',
    }],
  }),
  alta({
    id: 'sre-psd-15-2025', nombre: 'Alegar que una imagen se generó con IA no acredita su origen',
    expedienteActual: 'SRE-PSD-15/2025', tribunalActual: regional, materia: 'electoral', temaIA: 'evidencia_ia', fecha: '2025-03-19',
    resumen: 'La Sala Especializada analizó propaganda con menores identificables. La defensa alegó que las imágenes eran sintéticas, pero la Sala no encontró prueba que las vinculara con una herramienta de IA.',
    elementoIA: 'Verificar cómo se generan imágenes con una aplicación no demuestra que la imagen controvertida se haya creado con esa aplicación.',
    resultado: 'La resolución del 19 de marzo declaró existentes infracciones e impuso sanciones. Esta ficha no afirma la firmeza de esa resolución.',
    docs: [{ titulo: 'Sentencia de Sala Especializada — SRE-PSD-15/2025', tipo: 'sentencia', url: tep+'SRE-PSD-0015-2025-' }],
    criterios: [{
      tiene: true,
      tipo: 'sentencia_electoral',
      registro: 'No aplica',
      epoca: 'TEPJF',
      instanciaEmisora: regional,
      materia: 'Electoral',
      rubro: 'Carga probatoria: manifestar que una imagen es producto de IA no basta para probar su origen sintético',
      texto: 'Quien invoca como defensa que una imagen difundida en propaganda fue generada con inteligencia artificial debe aportar elementos probatorios que vinculen concretamente la imagen controvertida con su creación sintética.',
      fechaResolucion: '2025-03-19',
      expedienteOrigen: 'SRE-PSD-15/2025',
      reglasPrincipales: [
        'La sola afirmación de origen artificial no desvirtúa la apariencia de personas reales identificables.',
        'Mostrar capacidades genéricas de una app de IA no acredita el origen técnico de la pieza denunciada.',
      ],
      alcance: 'Resolución de Sala Regional Especializada; criterio probatorio en procedimientos sancionadores.',
      relevancia: 'Establece un estándar mínimo de prueba frente a la llamada "defensa de IA" en litigio.',
      casosAplicables: 'Procedimientos donde se dispute la autenticidad u origen sintético de evidencia visual.',
      implicaciones: 'Quienes generen contenido sintético en contextos regulados deben conservar trazabilidad o metadatos verificables.',
    }],
  }),
  rompehielos({
    docket: '558', tribunal: 'Décimo Tercer Tribunal Colegiado en Materia Administrativa del Primer Circuito',
    herramienta: 'Midjourney', instrucciones: 'cinco instrucciones de texto iterativas', juicio: '1636/25-EPI-01-7',
    sentencia: '2026-05-29', auto: '2026-10-20', driveId: '1FmTIpXTlcSa2HXw69CbVVFNGrnmzu2sb', folio: '20oct2026',
  }),
  rompehielos({
    docket: '566', tribunal: 'Cuarto Tribunal Colegiado en Materia Administrativa del Primer Circuito',
    herramienta: 'GPT-4o', instrucciones: 'una instrucción de texto', juicio: '1637/25-EPI-01-10',
    sentencia: '2026-05-06', auto: '2026-10-26', driveId: '1PUo9WzeA2jin_StoemhbGJpows7iEmp6', folio: '26oct2026',
  }),
];

/** Preserve the existing record if the same docket is already catalogued. */
function normalizar(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'');
}
function clave(c: CasoIA) {
  const docket = normalizar(c.expedienteActual ?? '').replace(/^amparodirecto/, '').replace(/([/-])0+(?=\d)/g,'$1');
  // Numeric amparo dockets are not unique across courts.
  return /^\d+\/\d{4}$/.test(docket) ? `${normalizar(c.tribunalActual ?? '')}:${docket}` : docket;
}
export const aliasCaso241 = ['9CMj4ssZrIXiytMLjot5', 'wcFw0E0jCWBe5Fw2jDgt'] as readonly string[];
export const caso241 = 'ad-241-2025-ia-accesibilidad';

export function esTesisDelCaso241(c: Pick<CasoIA, 'nombre' | 'expedienteActual' | 'tribunalActual'>): boolean {
  return clave(c as CasoIA) === clave(casosEditoriales[0]) ||
    (/^tesis\b/i.test(c.nombre ?? '') && /\b203310[67]\b/.test(c.nombre ?? ''));
}

// Enriquecimiento editorial verificado contra el Semanario Judicial de la Federación (SJF):
// - Registro digital 2031640 -> Jurisprudencia II.2o.C. J/2 K (12a.) — Elementos mínimos éticos y de derechos humanos (p. 599)
// - Registro digital 2031639 -> Jurisprudencia II.2o.C. J/1 K (12a.) — Validez de IA para calcular garantías en amparo (p. 597)
// - Registro digital 2031010 -> Tesis aislada II.2o.C.9 K (11a.), consolidada por II.2o.C. J/2 K (12a.)
const CRITERIO_RESPALDO_POR_ID: Record<string, Criterio> = {
  O14s7nZyZPz0Ux0HC2XV: {
    tiene: true,
    tipo: 'jurisprudencia',
    clave: 'II.2o.C. J/2 K (12a.)',
    registro: '2031640',
    epoca: 'Duodécima',
    instanciaEmisora: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    materia: 'Común',
    rubro: 'INTELIGENCIA ARTIFICIAL APLICADA EN PROCESOS JURISDICCIONALES. ELEMENTOS MÍNIMOS QUE DEBEN OBSERVARSE PARA SU USO ÉTICO Y RESPONSABLE CON PERSPECTIVA DE DERECHOS HUMANOS.',
    texto: 'La utilización de herramientas de inteligencia artificial en procesos jurisdiccionales con una perspectiva de derechos humanos, ética y responsable, exige que las personas juzgadoras observen como elementos mínimos los principios de: a) proporcionalidad e inocuidad; b) protección de datos personales; c) transparencia y explicabilidad; y d) supervisión y decisión humanas.',
    fechaResolucion: '2025-11-19',
    fechaPublicacion: '2026-01-09',
    expedienteOrigen: 'Quejas 212/2025 (29-jul-2025) y 404/2025 (24-oct-2025); Incidentes de suspensión (revisión) 359/2025 (6-nov-2025), 189/2025 (19-nov-2025) y 253/2025 (19-nov-2025)',
    publicacion: 'Gaceta del Semanario Judicial de la Federación, Libro 5, Enero de 2026, Tomo II, Volumen 1, página 599 (publicada el 9 de enero de 2026; obligatoria a partir del 12 de enero de 2026)',
    reglasPrincipales: [
      'Proporcionalidad e inocuidad: uso limitado a apoyo necesario y razonamientos numéricos, sin sustituir el razonamiento jurídico.',
      'Protección de datos personales: prohibido comprometer datos del expediente judicial.',
      'Transparencia y explicabilidad: declarar el uso, la metodología, los datos empleados y cómo se obtuvo el resultado para permitir auditoría.',
      'Supervisión y decisión humanas: la IA opera solo como auxiliar y nunca sustituye la deliberación ni la decisión judicial.',
    ],
    alcance: 'Jurisprudencia obligatoria por reiteración en el Segundo Circuito a partir del 12 de enero de 2026 (Acuerdo General Plenario 7/2025 (12a.)).',
    relevancia: 'Consolida como jurisprudencia vinculante la tesis aislada II.2o.C.9 K (11a.) (reg. 2031010) y fija el estándar mínimo ético y de derechos humanos para el uso judicial de IA.',
    casosAplicables: 'Procesos jurisdiccionales federales y locales en el ámbito del Segundo Circuito en los que se utilicen herramientas auxiliares de IA.',
    implicaciones: 'Obliga a jueces y tribunales del Segundo Circuito a sujetar cualquier uso auxiliar de IA a verificación humana, protección de datos y transparencia metodológica.',
    vigencia: 'vigente',
  },
  YYM004raeDDyy4eCxuHG: {
    tiene: true,
    tipo: 'jurisprudencia',
    clave: 'II.2o.C. J/1 K (12a.)',
    registro: '2031639',
    epoca: 'Duodécima',
    instanciaEmisora: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    materia: 'Común',
    rubro: 'INTELIGENCIA ARTIFICIAL APLICADA EN PROCESOS JURISDICCIONALES. CONSTITUYE UNA HERRAMIENTA VÁLIDA PARA CALCULAR EL MONTO DE LAS GARANTÍAS QUE SE FIJEN EN LOS JUICIOS DE AMPARO.',
    texto: 'Las herramientas de inteligencia artificial pueden emplearse válidamente en procesos jurisdiccionales para calcular el monto de las garantías que se fijen en los juicios de amparo, en el entendido de que su utilización no sustituye la labor de las personas juzgadoras, sino que facilitan y eficientizan la administración de justicia.',
    fechaResolucion: '2025-11-19',
    fechaPublicacion: '2026-01-09',
    expedienteOrigen: 'Quejas 212/2025 (29-jul-2025) y 404/2025 (24-oct-2025); Incidentes de suspensión (revisión) 359/2025 (6-nov-2025), 189/2025 (19-nov-2025) y 253/2025 (19-nov-2025)',
    publicacion: 'Gaceta del Semanario Judicial de la Federación, Libro 5, Enero de 2026, Tomo II, Volumen 1, página 597 (publicada el 9 de enero de 2026; obligatoria a partir del 12 de enero de 2026)',
    reglasPrincipales: [
      'La IA puede apoyar cálculos auxiliares (actualización de valores, tasas de interés, lapsos procesales) para cuantificar garantías en amparo.',
      'Aporta trazabilidad paso a paso, reduce errores numéricos y fortalece la motivación conforme al artículo 16 constitucional.',
      'No forma parte del núcleo decisorio ni sustituye el arbitrio ni la responsabilidad de la persona juzgadora.',
    ],
    alcance: 'Jurisprudencia obligatoria por reiteración en el Segundo Circuito a partir del 12 de enero de 2026 (Acuerdo General Plenario 7/2025 (12a.)).',
    relevancia: 'Primera jurisprudencia en México que avala el uso auxiliar de IA en cálculos de garantías en amparo; consolida la tesis aislada II.2o.C.8 K (11a.) (reg. 2031009).',
    casosAplicables: 'Fijación de garantías y contragarantías en incidentes de suspensión en juicios de amparo.',
    implicaciones: 'Habilita apoyo técnico verificable y auditable en cálculos numéricos de garantías manteniendo plena responsabilidad judicial.',
    vigencia: 'vigente',
  },
};

export function enriquecerCasoEditorial(c: CasoIA): CasoIA {
  let out: CasoIA = c;

  // Corrección integral de registros cruzados en Firestore para II.2o.C. J/2 K (reg. 2031640)
  if (out.id === 'O14s7nZyZPz0Ux0HC2XV') {
    const crit = CRITERIO_RESPALDO_POR_ID.O14s7nZyZPz0Ux0HC2XV;
    const docsExistentes = (out.documentos ?? []).filter(
      (d) =>
        !/\/detalle\/tesis\/2031639$/.test(d.url || '') &&
        !/\/detalle\/tesis\/2031640$/.test(d.url || ''),
    );
    const fuentesCorregidas = [
      {
        titulo: 'Jurisprudencia II.2o.C. J/2 K (12a.) — Registro digital 2031640 (SJF)',
        url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640',
        medio: 'SCJN — Semanario Judicial de la Federación',
        fecha: '2026-01-09',
      },
      {
        titulo: 'Criterio relacionado: Jurisprudencia II.2o.C. J/1 K (12a.) sobre garantías — Registro digital 2031639 (SJF)',
        url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031639',
        medio: 'SCJN — Semanario Judicial de la Federación',
        fecha: '2026-01-09',
      },
      ...(out.fuentes ?? [])
        .filter((f) => !/\/detalle\/tesis\/20316(39|40)$/.test(f.url || ''))
        .map((f) =>
          /centroeticajudicial\.org/i.test(f.url || '')
            ? {
                ...f,
                titulo: 'Blog del Centro de Ética Judicial — categoría inteligencia artificial (referencia a jurisprudencia del Segundo Circuito, enero 2026)',
              }
            : f,
        ),
    ];

    out = {
      ...out,
      nombre: 'Jurisprudencia II.2o.C. J/2 K (12a.) — Elementos mínimos para el uso ético y responsable de IA en procesos jurisdiccionales (reg. 2031640)',
      expedienteActual: 'Jurisprudencia II.2o.C. J/2 K (12a.), registro digital 2031640 — Quejas 212/2025 y 404/2025; ISR 359/2025, 189/2025 y 253/2025',
      tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
      resumen: 'Jurisprudencia por reiteración del Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito con registro digital 2031640, publicada en la Gaceta del Semanario Judicial de la Federación (Duodécima Época, Libro 5, enero de 2026, Tomo II, Vol. 1, p. 599) el 9 de enero de 2026 y obligatoria a partir del 12 de enero de 2026. Consolida la tesis aislada II.2o.C.9 K (11a.) (reg. 2031010) y fija cuatro elementos mínimos para el uso ético y responsable de herramientas de IA en procesos jurisdiccionales: proporcionalidad e inocuidad, protección de datos personales, transparencia y explicabilidad, y supervisión y decisión humanas. Se distingue del criterio hermano publicado el mismo día sobre cálculo de garantías en amparo, II.2o.C. J/1 K (12a.) con registro digital 2031639 (p. 597).',
      fechaReferencia: '2026-01-09',
      trayectoria: [
        {
          orden: 1,
          tribunal: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
          ubicacion: 'Toluca, Estado de México',
          expediente: 'Quejas 212/2025 y 404/2025; ISR 359/2025, 189/2025 y 253/2025',
          tipo: 'Quejas y revisiones en incidente de suspensión (reiteración)',
          fechaIngreso: '2025-07-29',
          fechaResolucion: '2025-11-19',
          estado: 'resuelto',
          generoCriterio: true,
          sentido: 'Cinco precedentes por unanimidad (29 jul. a 19 nov. 2025) que integran la jurisprudencia II.2o.C. J/2 K (12a.).',
        },
        {
          orden: 2,
          tribunal: 'Semanario Judicial de la Federación',
          ubicacion: 'Nacional',
          expediente: 'Gaceta SJF, Duodécima Época, Libro 5, enero de 2026, Tomo II, Vol. 1, p. 599',
          tipo: 'Publicación / jurisprudencia obligatoria',
          fechaIngreso: '2026-01-09',
          fechaResolucion: '2026-01-12',
          estado: 'resuelto',
          generoCriterio: true,
          sentido: 'Publicada el 9 de enero de 2026; obligatoria a partir del 12 de enero de 2026 (Acuerdo General Plenario 7/2025 (12a.)).',
        },
      ],
      documentos: [
        {
          titulo: 'Jurisprudencia II.2o.C. J/2 K (12a.) — Registro digital 2031640 (SJF)',
          tipo: 'tesis',
          url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640',
        },
        {
          titulo: 'Criterio relacionado: Jurisprudencia II.2o.C. J/1 K (12a.) sobre garantías — Registro digital 2031639 (SJF)',
          tipo: 'tesis',
          url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031639',
        },
        ...docsExistentes,
      ],
      fuentes: fuentesCorregidas,
      criterio: crit,
      criterios: [crit],
    };
    return out;
  }

  // Enriquecimiento y fechas judiciales verificadas para II.2o.C. J/1 K (reg. 2031639)
  if (out.id === 'YYM004raeDDyy4eCxuHG') {
    const crit = CRITERIO_RESPALDO_POR_ID.YYM004raeDDyy4eCxuHG;
    const trayectoriaLimpia = Array.isArray(out.trayectoria)
      ? out.trayectoria.map((inst) =>
          inst.orden === 1 && inst.fechaIngreso === '2025-01-01'
            ? { ...inst, fechaIngreso: '' }
            : inst,
        )
      : out.trayectoria;
    out = {
      ...out,
      tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
      fechaReferencia: '2026-01-09',
      trayectoria: trayectoriaLimpia,
      criterio: crit,
      criterios: [crit],
    };
    return out;
  }

  const respaldo = CRITERIO_RESPALDO_POR_ID[out.id];
  if (respaldo && !out.criterio?.tiene && !(out.criterios && out.criterios.some((x) => x?.tiene))) {
    out = { ...out, criterio: respaldo, criterios: [respaldo] };
  }

  // Trazabilidad de vigencia y fechas verificadas: tesis aislada II.2o.C.9 K (reg. 2031010)
  // superada/consolidada por jurisprudencia II.2o.C. J/2 K (reg. 2031640)
  if (out.id === 'D0YWuWHjUKj45sISuZmW') {
    const trayectoriaLimpia = Array.isArray(out.trayectoria)
      ? out.trayectoria.map((inst) =>
          inst.orden === 1 && inst.fechaIngreso === '2025-01-01'
            ? { ...inst, fechaIngreso: '' }
            : inst,
        )
      : out.trayectoria;
    out = {
      ...out,
      fechaReferencia: out.fechaReferencia || '2025-08-22',
      trayectoria: trayectoriaLimpia,
      criterio: out.criterio
        ? {
            ...out.criterio,
            fechaResolucion: out.criterio.fechaResolucion || '2025-07-29',
            fechaPublicacion: out.criterio.fechaPublicacion || '2025-08-22',
            vigencia: 'superada',
            sustituidaPor: out.criterio.sustituidaPor || {
              id: 'O14s7nZyZPz0Ux0HC2XV',
              clave: 'II.2o.C. J/2 K (12a.) (reg. 2031640)',
              nota: 'Este criterio aislado (reg. 2031010) evolucionó y quedó consolidado como jurisprudencia obligatoria por reiteración II.2o.C. J/2 K (12a.), registro digital 2031640, en el Segundo Circuito.',
            },
          }
        : out.criterio,
    };
  }

  return out;
}

export function agregarCasosEditoriales(input: readonly CasoIA[]): CasoIA[] {
  const casos = input
    .filter(c => !aliasCaso241.includes(c.id) && (c.id === caso241 || !esTesisDelCaso241(c)))
    .map(enriquecerCasoEditorial);
  const ids = new Set(casos.map(c => c.id));
  const expedientes = new Set(casos.map(clave));
  return [
    ...casosEditoriales.filter(c => !ids.has(c.id) && !expedientes.has(clave(c))),
    ...casos,
  ];
}

// Preview and the table can read the canonical public API while a release is
// pending. Enrich an existing matching record without adding or replacing it.
export function metadatosFechaEditorial(id: unknown) {
  const c = casosEditoriales.find(c => c.id === id);
  return c ? { fechaReferencia: c.fechaReferencia, fechaRegistroEditorial: c.fechaRegistroEditorial } : {};
}
