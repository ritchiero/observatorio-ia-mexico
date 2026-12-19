// Tipos para Casos y Criterios de IA

export interface Documento {
  titulo: string;
  tipo: 'sentencia' | 'demanda' | 'tesis' | 'amparo' | 'otro';
  url: string;
}

export interface Fuente {
  titulo: string;
  url: string;
  medio?: string;
  fecha?: string;
}

export interface Instancia {
  orden: number;
  tribunal: string;
  ubicacion: string;
  expediente: string;
  tipo: string; // "Amparo Indirecto", "Recurso de Revisión", etc.
  fechaIngreso: string;
  fechaResolucion?: string;
  estado: 'en_proceso' | 'resuelto';
  sentido?: string; // "Niega amparo", "Concede", "Revoca", etc.
  resumen?: string;
  ministroPonente?: string;
  votoParticular?: string;
  generoCriterio?: boolean;
  documentos?: Documento[];
}

export interface FundamentoLegal {
  articulo: string;
  ley: string;
  contenido: string;
}

export interface Criterio {
  tiene: boolean;
  tipo: 'tesis_aislada' | 'jurisprudencia' | 'sentencia_pleno_desestimada' | string;
  clave?: string;
  registro: string;
  epoca: string;
  instanciaEmisora: string;
  materia: string;
  rubro: string;
  texto: string;
  
  // Datos de publicación
  fechaResolucion?: string;
  fechaPublicacion?: string;
  votacion?: string;
  magistradoPonente?: string;
  secretario?: string;
  expedienteOrigen?: string;
  publicacion?: string;
  
  // Fundamentos
  fundamentosLegales?: FundamentoLegal[];
  definicionesJuridicas?: Record<string, string>;
  razonamientoJuridico?: {
    premisaMayor: string;
    premisaMenor: string;
    conclusion: string;
  };
  
  // Interpretación
  reglasPrincipales: string[];
  alcance: string;
  elementosDistintivos?: Record<string, string> | string[];
  
  // Impacto
  relevancia: string;
  casosAplicables: string | string[];
  implicaciones: string | {
    juridicas?: string[];
    practicas?: string[];
    futuras?: string[];
  };
  
  // Contexto y vigencia
  precedenteEstablecido?: string;
  vigencia?: 'vigente' | 'superada' | 'en_revision';
  sustituidaPor?: {
    id?: string;
    clave?: string;
    nota: string;
  };
  confirmacionPosterior?: {
    tribunal: string;
    expediente: string;
    sentido: string;
  };
}

export type TemaIA = 
  | 'jurimetria'
  | 'deepfakes'
  | 'algoritmos'
  | 'propiedad_intelectual'
  | 'discriminacion'
  | 'privacidad'
  | 'evidencia_ia'
  | 'herramientas_jurisdiccionales'
  | 'delitos_informaticos'
  | 'etica_judicial'
  | 'violencia_digital'
  | 'otro';

export type MateriaCaso = 
  | 'amparo'
  | 'penal'
  | 'civil'
  | 'administrativo'
  | 'laboral'
  | 'familiar'
  | 'electoral'
  | 'mercantil';

export interface CasoIA {
  id: string;
  folio?: string; // Folio de expediente (CAS-AAAA-NNN)

  // Identificación
  nombre: string;
  expedienteActual: string;
  tribunalActual: string;
  estado: 'en_proceso' | 'resuelto';
  
  // Clasificación
  materia: MateriaCaso;
  temaIA: TemaIA;
  subtema?: string;
  
  // Partes
  partes: {
    actor: string;
    demandado: string;
    terceros?: string;
  };
  
  // Contexto del caso
  resumen: string;
  hechos?: string;
  elementoIA: string; // Cómo se involucra la IA
  
  // Trayectoria procesal
  trayectoria: Instancia[];
  
  // Los criterios generados (lo más importante)
  criterio?: Criterio;
  criterios?: Criterio[];
  
  // Documentos y fuentes
  documentos: Documento[];
  fuentes: Fuente[];
  
  // Meta
  fechaRegistroEditorial?: string; // Primera publicación en el Observatorio.
  fechaReferencia?: string; // Resolución o publicación documental en fichas editoriales.
  fechaCreacion?: string;
  fechaActualizacion?: string;
  updatedAt?: string;
  nivelRevision?: 'automatizado' | 'humano' | 'editorial';
}

// Labels para UI
export const TEMAS_IA: Record<TemaIA, { label: string; emoji: string; color: string }> = {
  jurimetria: { label: 'Jurimetría', emoji: '📊', color: 'purple' },
  deepfakes: { label: 'Deepfakes', emoji: '🎭', color: 'red' },
  algoritmos: { label: 'Algoritmos', emoji: '🤖', color: 'blue' },
  propiedad_intelectual: { label: 'Propiedad Intelectual', emoji: '©️', color: 'indigo' },
  discriminacion: { label: 'Discriminación Algorítmica', emoji: '⚖️', color: 'orange' },
  privacidad: { label: 'Privacidad', emoji: '🔒', color: 'cyan' },
  evidencia_ia: { label: 'Evidencia con IA', emoji: '🔍', color: 'teal' },
  herramientas_jurisdiccionales: { label: 'Herramientas Jurisdiccionales', emoji: '⚙️', color: 'emerald' },
  delitos_informaticos: { label: 'Delitos Informáticos', emoji: '🔐', color: 'rose' },
  etica_judicial: { label: 'Ética Judicial', emoji: '⚖️', color: 'amber' },
  violencia_digital: { label: 'Violencia Digital', emoji: '🎭', color: 'pink' },
  otro: { label: 'Otro', emoji: '📁', color: 'gray' },
};

export const MATERIAS: Record<MateriaCaso, string> = {
  amparo: 'Amparo',
  penal: 'Penal',
  civil: 'Civil',
  administrativo: 'Administrativo',
  laboral: 'Laboral',
  familiar: 'Familiar',
  mercantil: 'Mercantil',
  electoral: 'Electoral',
};

export const TIPOS_CRITERIO: Record<string, { label: string; emoji: string; obligatoriedadEs: string; obligatoriedadEn: string; vinculante: 'obligatoria' | 'orientadora' | 'resolucion' }> = {
  jurisprudencia: {
    label: 'Jurisprudencia',
    emoji: '⚖️',
    obligatoriedadEs: 'Vinculante (obligatoria en su ámbito territorial/instancia)',
    obligatoriedadEn: 'Binding precedent (mandatory within its court/circuit)',
    vinculante: 'obligatoria',
  },
  'Precedente SCJN': {
    label: 'Precedente SCJN',
    emoji: '🏛️',
    obligatoriedadEs: 'Precedente obligatorio SCJN (si alcanzó mayoría calificada)',
    obligatoriedadEn: 'SCJN Precedent (binding if supermajority reached)',
    vinculante: 'obligatoria',
  },
  tesis_aislada: {
    label: 'Tesis Aislada',
    emoji: '📜',
    obligatoriedadEs: 'Orientadora (no obligatoria; criterio persuasivo)',
    obligatoriedadEn: 'Persuasive / non-binding isolated thesis',
    vinculante: 'orientadora',
  },
  sentencia_pleno_validez: {
    label: 'Sentencia Pleno (Validez)',
    emoji: '✅',
    obligatoriedadEs: 'Resolución constitucional del Pleno SCJN',
    obligatoriedadEn: 'SCJN Plenary constitutional ruling (upheld)',
    vinculante: 'obligatoria',
  },
  sentencia_pleno_desestimada: {
    label: 'Sentencia Pleno (Desestimada)',
    emoji: '🏛️',
    obligatoriedadEs: 'Desestimada sin mayoría de 8 votos (norma subsiste sin precedente vinculante)',
    obligatoriedadEn: 'Dismissed without 8-vote supermajority (no binding precedent)',
    vinculante: 'resolucion',
  },
  sentencia_electoral: {
    label: 'Criterio Electoral (TEPJF)',
    emoji: '🗳️',
    obligatoriedadEs: 'Resolución electoral (obligatoria para partes y autoridades vinculadas)',
    obligatoriedadEn: 'Electoral ruling (binding on parties and linked authorities)',
    vinculante: 'resolucion',
  },
};

export function getTipoCriterio(tipo: string): {
  label: string;
  emoji: string;
  obligatoriedadEs: string;
  obligatoriedadEn: string;
  vinculante: 'obligatoria' | 'orientadora' | 'resolucion';
} {
  return (
    TIPOS_CRITERIO[tipo] || {
      label: tipo || 'Criterio',
      emoji: '📌',
      obligatoriedadEs: 'Criterio documentado',
      obligatoriedadEn: 'Documented standard',
      vinculante: 'orientadora',
    }
  );
}

/** Devuelve el enlace directo al Semanario Judicial de la Federación si el registro es numérico. */
export function urlSjfTesis(registro?: string | null): string | null {
  if (!registro) return null;
  const digits = String(registro).replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 8
    ? `https://sjf2.scjn.gob.mx/detalle/tesis/${digits}`
    : null;
}

/** Construye una cita jurídica estándar para el caso / criterio principal. */
export function citaJuridicaCaso(caso: Pick<CasoIA, 'nombre' | 'expedienteActual' | 'tribunalActual' | 'criterio' | 'criterios' | 'fechaReferencia'>): string | undefined {
  const crits = criteriosDelCaso(caso);
  const c = crits[0];
  if (c && (c.clave || c.registro)) {
    const partes = [
      c.instanciaEmisora || caso.tribunalActual,
      c.epoca ? (/época/i.test(c.epoca) ? c.epoca : `${c.epoca} Época`) : null,
      c.clave ? `Tesis ${c.clave}` : null,
      c.registro && c.registro !== 'No aplica' ? `Registro digital: ${c.registro}` : null,
      c.rubro ? `«${c.rubro}»` : null,
      c.publicacion || (c.fechaPublicacion ? `Semanario Judicial de la Federación, ${c.fechaPublicacion}` : null),
    ].filter(Boolean);
    return partes.join(', ');
  }
  if (caso.expedienteActual || caso.tribunalActual) {
    return [caso.tribunalActual, caso.expedienteActual, caso.fechaReferencia ? `(${caso.fechaReferencia.slice(0, 10)})` : null, `«${caso.nombre}»`]
      .filter(Boolean)
      .join(', ');
  }
  return undefined;
}

/** A case may produce several criteria; criterio is the legacy first-item alias. */
export function criteriosDelCaso(caso: Pick<CasoIA, 'criterio' | 'criterios'>): Criterio[] {
  const items = caso.criterios?.length ? caso.criterios : caso.criterio ? [caso.criterio] : [];
  return items.filter(criterio => criterio?.tiene);
}

export interface FechaJudicialEtiquetada {
  fecha: string;
  etiquetaEs: string;
  etiquetaEn: string;
  tipo: 'publicacion_sjf' | 'resolucion' | 'referencia' | 'ingreso';
}

export interface FechasJudicialesCaso {
  publicacionSJF?: string;
  resolucion?: string;
  referencia?: string;
  ingreso?: string;
  principal: FechaJudicialEtiquetada | null;
}

function fechaIsoValida(v?: string | null): string | undefined {
  if (!v || typeof v !== 'string') return undefined;
  const s = v.trim();
  if (!s) return undefined;
  return Number.isFinite(Date.parse(s)) ? s : undefined;
}

/**
 * Extrae fechas judiciales con etiqueta explícita para no confundir `fechaIngreso`
 * (ingreso inicial del expediente o aproximación) con la publicación en el SJF o la resolución.
 */
export function fechasJudicialesCaso(
  caso: Pick<CasoIA, 'criterio' | 'criterios' | 'fechaReferencia' | 'trayectoria'>,
): FechasJudicialesCaso {
  const criterios = criteriosDelCaso(caso);
  const publicacionSJF = criterios.map((c) => fechaIsoValida(c.fechaPublicacion)).find(Boolean);

  const resolucionCriterio = criterios.map((c) => fechaIsoValida(c.fechaResolucion)).find(Boolean);
  const trayectoria = Array.isArray(caso.trayectoria) ? caso.trayectoria : [];
  const resolucionesInstancia = trayectoria
    .filter((t) => !/semanario judicial/i.test(t.tribunal || ''))
    .map((t) => fechaIsoValida(t.fechaResolucion))
    .filter((d): d is string => Boolean(d))
    .sort((a, b) => Date.parse(b) - Date.parse(a));
  const resolucion = resolucionCriterio || resolucionesInstancia[0];

  const referencia = fechaIsoValida(caso.fechaReferencia);
  const ingreso = trayectoria
    .filter((t) => !/semanario judicial/i.test(t.tribunal || ''))
    .map((t) => fechaIsoValida(t.fechaIngreso))
    .find(Boolean);

  let principal: FechaJudicialEtiquetada | null = null;
  if (publicacionSJF) {
    principal = { fecha: publicacionSJF, etiquetaEs: 'Publicación SJF', etiquetaEn: 'SJF publication', tipo: 'publicacion_sjf' };
  } else if (resolucion) {
    principal = { fecha: resolucion, etiquetaEs: 'Resolución', etiquetaEn: 'Ruling date', tipo: 'resolucion' };
  } else if (referencia) {
    principal = { fecha: referencia, etiquetaEs: 'Fecha judicial', etiquetaEn: 'Judicial date', tipo: 'referencia' };
  } else if (ingreso) {
    principal = { fecha: ingreso, etiquetaEs: 'Ingreso del expediente', etiquetaEn: 'Case filed', tipo: 'ingreso' };
  }

  return { publicacionSJF, resolucion, referencia, ingreso, principal };
}
