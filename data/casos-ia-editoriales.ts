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
    ...base, estado: 'resuelto', fechaReferencia: fechaReferencia ?? fecha,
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
  }),
  alta({
    id: 'sre-psl-19-2025', nombre: 'Imágenes sintéticas sin aviso en la elección judicial',
    expedienteActual: 'SRE-PSL-19/2025', tribunalActual: regional, materia: 'electoral', temaIA: 'deepfakes', fecha: '2025-08-25',
    resumen: 'La Sala no tuvo por vulnerado el interés superior de la niñez en la imagen que trató como sintética. Sí impuso amonestaciones por incumplir las reglas de propaganda aplicables a la elección judicial.',
    elementoIA: 'El caso distingue la afectación a una persona real de las obligaciones de transparencia de la propaganda. Un voto razonado cuestionó si la investigación corroboró suficientemente el origen artificial.',
    resultado: 'No se acreditó vulneración al interés superior de la niñez; sí incumplimiento de las reglas y se impusieron amonestaciones públicas.',
    docs: [{ titulo: 'Sentencia de Sala Especializada — SRE-PSL-19/2025', tipo: 'sentencia', url: tep+'SRE-PSL-0019-2025-' }],
  }),
  alta({
    id: 'sre-psd-15-2025', nombre: 'Alegar que una imagen se generó con IA no acredita su origen',
    expedienteActual: 'SRE-PSD-15/2025', tribunalActual: regional, materia: 'electoral', temaIA: 'evidencia_ia', fecha: '2025-03-19',
    resumen: 'La Sala Especializada analizó propaganda con menores identificables. La defensa alegó que las imágenes eran sintéticas, pero la Sala no encontró prueba que las vinculara con una herramienta de IA.',
    elementoIA: 'Verificar cómo se generan imágenes con una aplicación no demuestra que la imagen controvertida se haya creado con esa aplicación.',
    resultado: 'La resolución del 19 de marzo declaró existentes infracciones e impuso sanciones. Esta ficha no afirma la firmeza de esa resolución.',
    docs: [{ titulo: 'Sentencia de Sala Especializada — SRE-PSD-15/2025', tipo: 'sentencia', url: tep+'SRE-PSD-0015-2025-' }],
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
export function agregarCasosEditoriales(casos: readonly CasoIA[]): CasoIA[] {
  const ids = new Set(casos.map(c => c.id));
  const expedientes = new Set(casos.map(clave));
  return [
    ...casosEditoriales.filter(c => !ids.has(c.id) && !expedientes.has(clave(c))),
    ...casos,
  ];
}
