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

// Enriquecimiento editorial para jurisprudencias conocidas almacenadas en Firestore
// sin objeto `criterio` estructurado, y trazabilidad de tesis aislada -> jurisprudencia.
const CRITERIO_RESPALDO_POR_ID: Record<string, Criterio> = {
  O14s7nZyZPz0Ux0HC2XV: {
    tiene: true,
    tipo: 'jurisprudencia',
    clave: 'II.2o.C. J/2 K (12a.)',
    registro: '2031640',
    epoca: 'Duodécima',
    instanciaEmisora: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    materia: 'Común',
    rubro: 'Inteligencia artificial en la función jurisdiccional: principios éticos y límites de uso auxiliar',
    texto: 'Criterio jurisprudencial por reiteración del Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito sobre el uso ético, transparente y estrictamente auxiliar de herramientas de inteligencia artificial en la labor jurisdiccional.',
    reglasPrincipales: [
      'La IA es únicamente herramienta auxiliar; jamás sustituye la decisión ni la motivación judicial.',
      'Su uso exige transparencia, supervisión humana y respeto a derechos fundamentales.',
    ],
    alcance: 'Jurisprudencia obligatoria para órganos jurisdiccionales del Segundo Circuito.',
    relevancia: 'Consolida como jurisprudencia vinculante los estándares éticos del Segundo Circuito para el uso judicial de IA.',
    casosAplicables: 'Procesos jurisdiccionales federales y locales en el ámbito del Segundo Circuito.',
    implicaciones: 'Obliga a jueces y tribunales del Segundo Circuito a sujetar cualquier uso auxiliar de IA a verificación humana y transparencia.',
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
    rubro: 'Inteligencia artificial como herramienta auxiliar para calcular garantías en el juicio de amparo',
    texto: 'Jurisprudencia del Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito que avala el uso auxiliar de inteligencia artificial para apoyar cálculos técnicos en la fijación de garantías en amparo, bajo revisión y motivación del juzgador.',
    reglasPrincipales: [
      'El cálculo auxiliar con IA debe ser verificado y motivado por la persona juzgadora.',
      'No sustituye el arbitrio judicial ni exime de fundamentación legal.',
    ],
    alcance: 'Jurisprudencia obligatoria en el Segundo Circuito.',
    relevancia: 'Primera jurisprudencia en México sobre uso de IA como apoyo cuantitativo en incidentes de suspensión en amparo.',
    casosAplicables: 'Fijación de garantías y contragarantías en incidentes de suspensión en amparo.',
    implicaciones: 'Habilita apoyo técnico verificable en cálculos de garantías manteniendo plena responsabilidad judicial.',
    vigencia: 'vigente',
  },
};

export function enriquecerCasoEditorial(c: CasoIA): CasoIA {
  const respaldo = CRITERIO_RESPALDO_POR_ID[c.id];
  let out = c;
  if (respaldo && !c.criterio?.tiene && !(c.criterios && c.criterios.some((x) => x?.tiene))) {
    out = { ...out, criterio: respaldo, criterios: [respaldo] };
  }
  // Trazabilidad de vigencia: tesis aislada II.2o.C.9 K superada/consolidada por jurisprudencia II.2o.C. J/2 K
  if (out.id === 'D0YWuWHjUKj45sISuZmW' && out.criterio && !out.criterio.sustituidaPor) {
    out = {
      ...out,
      criterio: {
        ...out.criterio,
        vigencia: 'superada',
        sustituidaPor: {
          id: 'O14s7nZyZPz0Ux0HC2XV',
          clave: 'II.2o.C. J/2 K (12a.)',
          nota: 'Este criterio aislado evolucionó y quedó consolidado como jurisprudencia obligatoria por reiteración en el Segundo Circuito.',
        },
      },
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
