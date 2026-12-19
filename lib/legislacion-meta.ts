// Inteligencia legislativa determinista (sin red):
// - Ordenamiento jurídico afectado
// - Comisión parlamentaria de turno
// - Días sin movimiento / estancamiento procesal
// - Normalización canónica de estatus (integridad de suma OIA-001)
// - Taxonomía temática unificada (tematicas + temas + categoriaTema + texto)

import { entidadDe } from './camaras.ts';

export interface IniciativaMetaInput {
  id?: string;
  titulo?: string;
  descripcion?: string;
  resumen?: string;
  tipo?: string;
  status?: string;
  estatus?: string;
  legislatura?: string;
  camara?: string;
  entidadFederativa?: string;
  comision?: string;
  fecha?: unknown;
  temas?: string[];
  tematicas?: string[];
  categoriaTema?: string;
  categoriasImpacto?: string[];
  eventos?: Array<{
    fecha?: unknown;
    tipo?: string;
    descripcion?: string;
  }>;
}

export type BucketEstatusLegislativo = 'activa' | 'aprobada' | 'desechada' | 'rechazada';

/** Bucket canónico de estatus compartido entre portada, /legislacion e /api/indice. */
export function normalizarEstatusLegislativo(status?: string): BucketEstatusLegislativo {
  const s = (status || '').toString().toLowerCase().trim();
  if (s.includes('aprobad') || s.includes('publicad') || s.includes('vigente')) return 'aprobada';
  if (s.includes('rechazad')) return 'rechazada';
  if (s.includes('desechad') || s.includes('archivad') || s.includes('retirad') || s.includes('abandonad')) {
    return 'desechada';
  }
  return 'activa';
}

/** Calcula contadores cuya suma siempre cuadra con `total` (OIA-001). */
export function conteoLegislativo(iniciativas: Array<{ status?: string; estatus?: string }>) {
  let activas = 0;
  let aprobadas = 0;
  let desechadas = 0;
  let rechazadas = 0;
  for (const i of iniciativas) {
    const b = normalizarEstatusLegislativo(i.status || i.estatus);
    if (b === 'aprobada') aprobadas++;
    else if (b === 'rechazada') rechazadas++;
    else if (b === 'desechada') desechadas++;
    else activas++;
  }
  return {
    total: iniciativas.length,
    activas,
    aprobadas,
    desechadas: desechadas + rechazadas,
    soloDesechadas: desechadas,
    rechazadas,
  };
}

function norm(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface OrdenamientoInfo {
  clave: string;
  labelEs: string;
  labelEn: string;
}

const REGLAS_ORDENAMIENTO: Array<OrdenamientoInfo & { re: RegExp }> = [
  {
    clave: 'cpeum',
    labelEs: 'Constitución (CPEUM)',
    labelEn: 'Constitution (CPEUM)',
    re: /constitucion politica|art[ií]culo 73|art\.\s*73|reforma constitucional|constitucion local|constitucion del estado/,
  },
  {
    clave: 'ley_ia',
    labelEs: 'Ley General / Federal de IA (nueva)',
    labelEn: 'General / Federal AI Law (new)',
    re: /expide la ley (general|federal|estatal|para|de) .{0,45}inteligencia artificial|ley general de inteligencia artificial|ley federal de inteligencia artificial|ley que regula la inteligencia artificial|ley de inteligencia artificial/,
  },
  {
    clave: 'codigo_penal',
    labelEs: 'Código Penal',
    labelEn: 'Criminal Code',
    re: /codigo penal|codigo nacional de procedimientos penales|delitos? informatic|199 octies|176 bis|suplantacion de identidad/,
  },
  {
    clave: 'lfda_pi',
    labelEs: 'Derecho de Autor / Propiedad Industrial',
    labelEn: 'Copyright / Industrial Property (LFDA / LFPPI)',
    re: /derecho de autor|derechos de autor|lfda|propiedad industrial|lfppi|propiedad intelectual|indautor|impi/,
  },
  {
    clave: 'lgamvlv',
    labelEs: 'Ley de Acceso de las Mujeres (LGAMVLV)',
    labelEn: 'Women’s Access to a Violence-Free Life Law (LGAMVLV)',
    re: /acceso de las mujeres a una vida libre de violencia|lgamvlv|violencia digital|ley olimpia/,
  },
  {
    clave: 'educacion',
    labelEs: 'Ley General de Educación',
    labelEn: 'General Education Law',
    re: /ley general de educacion|ley de educacion|educacion superior/,
  },
  {
    clave: 'salud',
    labelEs: 'Ley General de Salud',
    labelEn: 'General Health Law',
    re: /ley general de salud|ley de salud/,
  },
  {
    clave: 'trabajo',
    labelEs: 'Ley Federal del Trabajo',
    labelEn: 'Federal Labor Law',
    re: /ley federal del trabajo|ley de los trabajadores|ambito laboral/,
  },
  {
    clave: 'datos_privacidad',
    labelEs: 'Protección de Datos Personales',
    labelEn: 'Personal Data Protection Law',
    re: /proteccion de datos personales|lfpdppp|lgpdpso|datos biometricos/,
  },
  {
    clave: 'justicia_amparo',
    labelEs: 'Ley de Amparo / Justicia y Proceso',
    labelEn: 'Amparo Law / Judicial Procedure',
    re: /ley de amparo|ley organica del poder judicial|codigo de comercio|procedimiento administrativo|justicia digital/,
  },
  {
    clave: 'electoral',
    labelEs: 'Legislación Electoral (LGIPE)',
    labelEn: 'Electoral Legislation (LGIPE)',
    re: /instituciones y procedimientos electorales|lgipe|delitos electorales|partidos politicos|materia electoral/,
  },
  {
    clave: 'telecom_consumidor',
    labelEs: 'Telecomunicaciones / Consumidor',
    labelEn: 'Telecommunications / Consumer Law',
    re: /telecomunicaciones y radiodifusion|proteccion al consumidor|profeco|comercio electronico/,
  },
  {
    clave: 'ninez',
    labelEs: 'Derechos de Niñas, Niños y Adolescentes',
    labelEn: 'Children & Adolescents Rights Law',
    re: /ninas, ninos y adolescentes|menores de edad|proteccion de menores/,
  },
];

export const ORDENAMIENTOS_CATALOGO: OrdenamientoInfo[] = [
  ...REGLAS_ORDENAMIENTO.map(({ clave, labelEs, labelEn }) => ({ clave, labelEs, labelEn })),
  { clave: 'otro', labelEs: 'Otro ordenamiento', labelEn: 'Other statute' },
];

export function ordenamientoAfectado(iniciativa: IniciativaMetaInput): OrdenamientoInfo {
  const txt = norm(`${iniciativa.titulo || ''} ${iniciativa.tipo || ''} ${iniciativa.descripcion?.slice(0, 260) || ''}`);
  for (const r of REGLAS_ORDENAMIENTO) {
    if (r.re.test(txt)) {
      return { clave: r.clave, labelEs: r.labelEs, labelEn: r.labelEn };
    }
  }
  return { clave: 'otro', labelEs: 'Otro ordenamiento', labelEn: 'Other statute' };
}

const NEGACION_TURNO_RE =
  /\b(no\s+se\s+ha(?:\s+\w+){0,3}\s+turno|no\s+se\s+verific[oó].*turno|sin\s+turno|sin\s+confirmaci[oó]n\s+de\s+turno|no\s+fue\s+turnad|no\s+se\s+turn[oó]|pendiente\s+de\s+turno|a[uú]n\s+sin\s+turno|ni\s+una\s+aprobaci[oó]n)\b/i;

const NO_PARLAMENTARIA_RE =
  /^(?:comisi[oó]n(?:es)?\s+(?:unidas\s+)?de\s+)?(delitos?|il[ií]citos?|hechos?|conductas?|actos?|faltas?|infracciones?|violencia|fraudes?|abusos?|da[nñ]os?|errores?|posibles?\s+delitos?|l\s+senado)\b/i;

const INVALIDA_COMISION_RE =
  /^(posterior|previo|alguno?|ningun[oa]?|confirmad[oa]|pendiente|verificad[oa]|ni\s+|del\s+\d|a\s+comisiones\s+unidas\s+publicado)/i;

function limpiarComisionExtraida(raw: string): string | null {
  let c = raw
    .replace(/\s+/g, ' ')
    .replace(/^(?:directo\s+)?a\s+(?:las?|la)\s+/i, '')
    .replace(/\s*,?\s*(?:para\s+(?:dictamen|su\s+estudio|opini[oó]n|conocimiento)|con\s+la\s+finalidad\s+de|publicad[oa]\s+para|en\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?:\s+\d{4})?|liderad[oa]\s+por)[\s\S]*$/i, '')
    .replace(/\s*\(\s*dictamina\w*\s*\)\s*$/i, '')
    .replace(/^[\s:;,\-–—(]+|[\s:;,\-–—]+$/g, '')
    .trim();

  // Quita paréntesis de cierre huérfano si no hubo apertura
  if (c.endsWith(')') && !c.includes('(')) {
    c = c.slice(0, -1).trim();
  }

  if (c.length < 6) return null;
  if (NEGACION_TURNO_RE.test(c)) return null;
  if (INVALIDA_COMISION_RE.test(c)) return null;
  if (NO_PARLAMENTARIA_RE.test(c)) return null;
  // Rechaza frases genéricas que no nombran una comisión concreta (p. ej. "comisiones unidas" a secas)
  if (/^comisi[oó]n(?:es)?(?:\s+unidas)?$/i.test(c)) return null;

  return c;
}

/** Extrae la comisión parlamentaria de turno desde `comision`, `eventos[]` o `descripcion`. */
export function comisionDe(iniciativa: IniciativaMetaInput): string | null {
  if (typeof iniciativa.comision === 'string' && iniciativa.comision.trim()) {
    const clean = limpiarComisionExtraida(iniciativa.comision);
    if (clean) return clean;
  }

  const textos: string[] = [];
  if (Array.isArray(iniciativa.eventos)) {
    for (const ev of iniciativa.eventos) {
      if (ev?.descripcion) textos.push(String(ev.descripcion));
    }
  }
  if (typeof iniciativa.descripcion === 'string' && iniciativa.descripcion.trim()) {
    textos.push(iniciativa.descripcion);
  }

  for (const texto of textos) {
    const clausulas = texto.split(/[.;\n]+/).map((s) => s.trim()).filter(Boolean);
    for (const clausula of clausulas) {
      // Nunca extraer una comisión de una oración que niega o declara incierto el turno
      if (NEGACION_TURNO_RE.test(clausula)) continue;

      // 1) Etiqueta explícita "Turno: ..." (requiere dos puntos)
      const mEtiqueta = clausula.match(/\bturno\s*:\s*([^.;\n]{6,180})/i);
      if (mEtiqueta?.[1]) {
        const clean = limpiarComisionExtraida(mEtiqueta[1]);
        if (clean) return clean;
      }

      // 2) Expresión de turno explícita hacia comisiones parlamentarias
      const mTurno = clausula.match(
        /\bturnad[ao]\s+(?:directo\s+)?a\s+(?:las?\s+)?((?:comisi[oó]n(?:es)?\s+(?:unidas\s+)?(?:especial\s+|permanente\s+)?de\s+)[^.;\n]{4,180})/i,
      );
      if (mTurno?.[1]) {
        const clean = limpiarComisionExtraida(mTurno[1]);
        if (clean) return clean;
      }

      // 3) Referencia explícita a Comisiones Unidas / Comisión parlamentaria (nombre propio con mayúscula inicial; excluye "comisión de delitos")
      const mComision = clausula.match(
        /\b([Cc]omisi[oó]n(?:es)?\s+(?:[Uu]nidas\s+|[Ee]special\s+|[Pp]ermanente\s+)?de\s+[A-ZÁÉÍÓÚÑ][a-zA-ZáéíóúñÁÉÍÓÚÑ,\s\-()]{4,240})/,
      );
      if (mComision?.[1]) {
        const clean = limpiarComisionExtraida(mComision[1]);
        if (clean) return clean;
      }
    }
  }
  return null;
}

function parseFecha(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v : null;
  if (typeof v === 'object' && v !== null) {
    const obj = v as { toDate?: () => Date; _seconds?: number; seconds?: number };
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      return Number.isFinite(d.getTime()) ? d : null;
    }
    const s = typeof obj._seconds === 'number' ? obj._seconds : typeof obj.seconds === 'number' ? obj.seconds : null;
    if (s !== null) return new Date(s * 1000);
  }
  if (typeof v === 'string') {
    const d = new Date(v);
    return Number.isFinite(d.getTime()) ? d : null;
  }
  return null;
}

export interface RezagoInfo {
  dias: number | null;
  ultimaFecha: string | null;
  estancada: boolean;
  cerrada: boolean;
  legislaturaVencida: boolean;
  etiquetaEs: string;
  etiquetaEn: string;
}

export function esLegislaturaVigente(legislatura?: string): boolean {
  const l = (legislatura || '').trim().toUpperCase();
  if (!l) return true;
  if (l === 'LXIV' || l === 'LXV' || /^II_/.test(l)) return false;
  return true;
}

export function diasSinMovimiento(iniciativa: IniciativaMetaInput, hoy = new Date()): RezagoInfo {
  const bucket = normalizarEstatusLegislativo(iniciativa.status || iniciativa.estatus);
  const cerrada = bucket !== 'activa';
  const legislaturaVencida = !esLegislaturaVigente(iniciativa.legislatura);

  const fechas: Date[] = [];
  const fBase = parseFecha(iniciativa.fecha);
  if (fBase) fechas.push(fBase);
  if (Array.isArray(iniciativa.eventos)) {
    for (const ev of iniciativa.eventos) {
      const fe = parseFecha(ev?.fecha);
      if (fe) fechas.push(fe);
    }
  }
  if (!fechas.length) {
    return {
      dias: null,
      ultimaFecha: null,
      estancada: false,
      cerrada,
      legislaturaVencida,
      etiquetaEs: cerrada ? 'Trámite cerrado' : 'Sin fecha de movimiento',
      etiquetaEn: cerrada ? 'Closed' : 'No activity date',
    };
  }
  fechas.sort((a, b) => b.getTime() - a.getTime());
  const ultima = fechas[0];
  const dias = Math.max(0, Math.floor((hoy.getTime() - ultima.getTime()) / 86_400_000));
  const estancada = !cerrada && (dias >= 180 || legislaturaVencida);

  if (cerrada) {
    return {
      dias,
      ultimaFecha: ultima.toISOString().slice(0, 10),
      estancada: false,
      cerrada: true,
      legislaturaVencida,
      etiquetaEs: bucket === 'aprobada' ? 'Concluida / aprobada' : 'Concluida / archivada',
      etiquetaEn: bucket === 'aprobada' ? 'Approved / enacted' : 'Closed / archived',
    };
  }

  const meses = Math.floor(dias / 30);
  const tiempoEs = dias >= 365 ? `${Math.floor(dias / 365)} año(s)` : meses >= 2 ? `${meses} meses` : `${dias} d`;
  const tiempoEn = dias >= 365 ? `${Math.floor(dias / 365)} yr(s)` : meses >= 2 ? `${meses} mo` : `${dias} d`;

  return {
    dias,
    ultimaFecha: ultima.toISOString().slice(0, 10),
    estancada,
    cerrada: false,
    legislaturaVencida,
    etiquetaEs: legislaturaVencida
      ? `Legislatura concluida (${iniciativa.legislatura}) · ${tiempoEs} sin trámite`
      : `${tiempoEs} sin movimiento registrado`,
    etiquetaEn: legislaturaVencida
      ? `Expired term (${iniciativa.legislatura}) · ${tiempoEn} stagnant`
      : `${tiempoEn} since last recorded step`,
  };
}

export interface TemaCanonico {
  clave: string;
  labelEs: string;
  labelEn: string;
}

const REGLAS_TEMA: Array<TemaCanonico & { re: RegExp }> = [
  { clave: 'regulacion_general', labelEs: 'Regulación general / Ley de IA', labelEn: 'General Regulation / AI Law', re: /regulacion[_\s]general|regulacion[_\s]integral|ley general|ley federal|marco regulatorio|articulo 73|facultades[_\s]congreso|agencia[_\s]regulador|gobernanza|clasificacion[_\s]riesgos/ },
  { clave: 'deepfakes_violencia', labelEs: 'Deepfakes y violencia digital', labelEn: 'Deepfakes & Digital Violence', re: /deepfake|violencia[_\s]digital|violencia[_\s]genero|violencia[_\s]sexual|pornografia|imagen.*intima|contenido[_\s]sintetico|proteccion[_\s]mujeres|proteccion[_\s]menores|ley olimpia/ },
  { clave: 'delitos_ciberseguridad', labelEs: 'Delitos y ciberseguridad', labelEn: 'Cybercrime & Security', re: /ciberseguridad|ciberdelin|delitos?[_\s]informatic|delitos?[_\s]digital|codigo[_\s]penal|fraude|extorsion|suplantacion|usurpacion|seguridad[_\s]y[_\s]delitos|\bdelitos\b/ },
  { clave: 'propiedad_intelectual', labelEs: 'Propiedad intelectual y derechos de autor', labelEn: 'Intellectual Property & Copyright', re: /propiedad[_\s]intelectual|derechos?[_\s]de[_\s]autor|derechos[_\s]autor|lfda|doblaje|voz|autoria|creadores|patente|indautor|impi/ },
  { clave: 'privacidad_datos', labelEs: 'Privacidad y datos personales', labelEn: 'Privacy & Personal Data', re: /privacidad|datos[_\s]personales|biometric|reconocimiento facial|vigilancia|identidad[_\s]digital/ },
  { clave: 'justicia_proceso', labelEs: 'Justicia y Poder Judicial', labelEn: 'Courts & Justice', re: /justicia|judicial|amparo|tribunal|juzgado|supervision[_\s]humana|procedimiento[_\s]administrativo|responsabilidad/ },
  { clave: 'educacion', labelEs: 'Educación', labelEn: 'Education', re: /educacion|docente|escuela|universidad|alfabetizacion|aula|pantalla/ },
  { clave: 'salud', labelEs: 'Salud', labelEn: 'Health', re: /\bsalud\b|medic|hospital|diagnostico|sanitario|expediente clinico/ },
  { clave: 'laboral', labelEs: 'Trabajo y empleo', labelEn: 'Labor & Employment', re: /laboral|trabajo|trabajador|empleo|sindicato|automatizacion/ },
  { clave: 'electoral', labelEs: 'Electoral y democracia', labelEn: 'Elections & Democracy', re: /electoral|campana|eleccion|propaganda|desinformacion|manipulacion[_\s]politica/ },
  { clave: 'sector_publico', labelEs: 'Sector público y gobierno digital', labelEn: 'Public Sector & Digital Gov', re: /sector[_\s]publico|gobierno[_\s]digital|administracion[_\s]publica|transparencia|datos[_\s]abiertos|contratacion/ },
  { clave: 'neuroderechos_etica', labelEs: 'Ética, transparencia y neuroderechos', labelEn: 'Ethics, Transparency & Neurorights', re: /neuroderech|etica|sesgo|discriminacion|derechos[_\s]humanos|derechos[_\s]digitales/ },
];

export const TEMAS_CANONICOS: TemaCanonico[] = REGLAS_TEMA.map(({ clave, labelEs, labelEn }) => ({
  clave,
  labelEs,
  labelEn,
}));

/** Unifica temas[], tematicas[], categoriaTema, categoriasImpacto[] y texto en claves canónicas. */
export function temasUnificados(iniciativa: IniciativaMetaInput): string[] {
  const bag = norm(
    [
      ...(iniciativa.temas || []),
      ...(iniciativa.tematicas || []),
      iniciativa.categoriaTema,
      ...(iniciativa.categoriasImpacto || []),
      iniciativa.titulo,
      iniciativa.descripcion?.slice(0, 300),
    ]
      .filter(Boolean)
      .join(' ')
  );
  const hits: string[] = [];
  for (const r of REGLAS_TEMA) {
    if (r.re.test(bag)) hits.push(r.clave);
  }
  return hits.length ? hits : ['regulacion_general'];
}

export function entidadNormalizada(iniciativa: IniciativaMetaInput): string {
  return entidadDe(iniciativa as { entidadFederativa?: string; camara?: string; titulo?: string }) || 'Federal';
}
