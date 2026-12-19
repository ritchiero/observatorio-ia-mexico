// lib/nivelConfianza.ts
//
// Clasifica el "nivel de confianza" de un registro del Observatorio según la
// jerarquía de fuentes que seguimos:
//
//   1. Fuente oficial      — gobierno / poder judicial / organismos públicos
//   2. Fuente documentada  — fuente pública verificable (p. ej. diario de
//                            circulación nacional) pendiente de corroboración oficial
//   3. Sin fuente citada   — no debería ocurrir; marcador interno
//
// Es agnóstico al tipo de registro (anuncio, iniciativa, caso): recorre el
// objeto y extrae cualquier URL presente (fuentes[], fuenteOriginal,
// documentos[], trayectoria[].documentos[], etc.) sin depender de su forma.

export type NivelConfianza = 'oficial' | 'documentada' | 'sin_verificar';

// Dominios de fuentes oficiales / autoritativas. Se valida ESTRICTAMENTE sobre
// el hostname (nunca sobre la ruta/slug de la URL) para evitar falsos positivos
// cuando una nota de prensa menciona /diputados, /scjn o /unesco en el path.
const DOMINIOS_OFICIALES_EXACTOS = new Set([
  'gob.mx',
  'inai.org.mx',
  'ine.mx',
  'cndh.org.mx',
  'banxico.org.mx',
  'inegi.org.mx',
  'unam.mx',
  'ipn.mx',
  'uam.mx',
  'cicese.mx',
  'conahcyt.mx',
  'unesco.org',
  'europa.eu',
  'un.org',
  'oecd.org',
]);

const SUFIJOS_OFICIALES = [
  '.gob.mx',
  '.inai.org.mx',
  '.ine.mx',
  '.cndh.org.mx',
  '.banxico.org.mx',
  '.inegi.org.mx',
  '.unam.mx',
  '.ipn.mx',
  '.uam.mx',
  '.cicese.mx',
  '.conahcyt.mx',
  '.unesco.org',
  '.europa.eu',
  '.un.org',
  '.oecd.org',
];

const RE_HOST_OFICIAL_EXTRA =
  /(^|\.)(congreso[a-z0-9-]*\.(gob|org)\.mx|poderjudicial[a-z0-9-]*\.(gob|org)\.mx|pj[a-z0-9-]*\.gob\.mx|tsj[a-z0-9-]*\.(gob|org)\.mx|tribunal[a-z0-9-]*\.(gob|org)\.mx|tepjf\.gob\.mx|trife\.gob\.mx|scjn\.gob\.mx|cjf\.gob\.mx|tfja\.gob\.mx|diputados\.gob\.mx|senado\.gob\.mx)$/i;

/** Verifica estrictamente el hostname de una URL para determinar si es fuente oficial. */
export function esUrlOficial(url: string | undefined | null): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host) return false;
    if (DOMINIOS_OFICIALES_EXACTOS.has(host)) return true;
    if (SUFIJOS_OFICIALES.some((s) => host.endsWith(s))) return true;
    return RE_HOST_OFICIAL_EXTRA.test(host);
  } catch {
    return false;
  }
}

const RE_URL = /https?:\/\/[^\s"'<>)\]}]+/gi;

function collectUrls(value: unknown, acc: string[]): void {
  if (typeof value === 'string') {
    const matches = value.match(RE_URL);
    if (matches) acc.push(...matches);
  } else if (Array.isArray(value)) {
    for (const v of value) collectUrls(v, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value as Record<string, unknown>)) collectUrls(v, acc);
  }
}

/** Extrae todas las URLs presentes en cualquier campo del registro. */
export function urlsDeRegistro(item: unknown): string[] {
  const acc: string[] = [];
  collectUrls(item, acc);
  return acc;
}

/** Devuelve el nivel de confianza del registro según su mejor fuente. */
export function nivelConfianza(item: unknown): NivelConfianza {
  const urls = urlsDeRegistro(item);
  if (urls.length === 0) return 'sin_verificar';
  if (urls.some((u) => esUrlOficial(u))) return 'oficial';
  return 'documentada';
}

/** Metadatos de presentación (sin clases Tailwind: las define el componente). */
export interface NivelInfo {
  nivel: NivelConfianza;
  label: string;
  short: string;
  emoji: string;
  desc: string;
}

export const NIVEL_INFO: Record<NivelConfianza, NivelInfo> = {
  oficial: {
    nivel: 'oficial',
    label: 'Fuente oficial',
    short: 'Fuente oficial',
    emoji: '🟢',
    desc: 'Verificado contra al menos una fuente gubernamental o judicial: gob.mx, DOF, SCJN/SJF, congresos u organismos públicos.',
  },
  documentada: {
    nivel: 'documentada',
    label: 'Fuente documentada',
    short: 'Documentada',
    emoji: '🔵',
    desc: 'Citado con fuente pública verificable (p. ej. diario de circulación nacional), pendiente de corroboración en fuente oficial.',
  },
  sin_verificar: {
    nivel: 'sin_verificar',
    label: 'Sin fuente citada',
    short: 'Sin verificar',
    emoji: '⚪',
    desc: 'Sin URL de fuente registrada. El Observatorio no publica datos en este nivel.',
  },
};

export function infoDeRegistro(item: unknown): NivelInfo {
  return NIVEL_INFO[nivelConfianza(item)];
}
