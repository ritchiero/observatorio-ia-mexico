// Clasificación pura (sin red ni Firestore) para el dossier temático
// "IA y Propiedad Intelectual en México" (/ia-pi y /en/ia-pi).

import { temasUnificados, type IniciativaMetaInput } from './legislacion-meta.ts';

const PI_TEXTO_RE =
  /\b(propiedad intelectual|derechos? de autor|derecho de autor|derechos? conexos|indautor|impi\b|marcanet|lfda\b|ley federal del derecho de autor|propiedad industrial|patentes?|marcas?\b|doblaje|clonaci[oó]n de voz|voz sint[eé]tica|actores? de voz|actores? de doblaje|obras? generadas? por ia|autor[ií]a humana|avatar virtual|rompehielos|plagio)\b/i;

function normalizarTexto(s: unknown): string {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface CasoPiInput {
  id?: string;
  temaIA?: string;
  nombre?: string;
  resumen?: string;
  elementoIA?: string;
  tribunalActual?: string;
  expedienteActual?: string;
  materia?: string;
  criterio?: { rubro?: string; texto?: string } | null;
  criterios?: Array<{ rubro?: string; texto?: string }> | null;
}

export function esCasoPI(caso: CasoPiInput): boolean {
  if (caso.temaIA === 'propiedad_intelectual') return true;
  const texto = normalizarTexto(
    [
      caso.nombre,
      caso.resumen,
      caso.elementoIA,
      caso.tribunalActual,
      caso.criterio?.rubro,
      ...(caso.criterios ?? []).map((c) => c.rubro),
    ]
      .filter(Boolean)
      .join(' ')
  );
  return PI_TEXTO_RE.test(texto);
}

export function esIniciativaPI(iniciativa: IniciativaMetaInput): boolean {
  const temas = temasUnificados(iniciativa);
  if (temas.includes('propiedad_intelectual')) return true;
  if (iniciativa.tipo === 'reforma_derechos_autor') return true;
  const texto = normalizarTexto(
    [iniciativa.titulo, iniciativa.descripcion, iniciativa.resumen].filter(Boolean).join(' ')
  );
  return PI_TEXTO_RE.test(texto);
}

export interface AnuncioPiInput {
  id?: string;
  titulo?: string;
  descripcion?: string;
  dependencia?: string;
  responsable?: string;
  citaPromesa?: string;
}

export function esAnuncioPI(anuncio: AnuncioPiInput): boolean {
  const texto = normalizarTexto(
    [
      anuncio.titulo,
      anuncio.descripcion,
      anuncio.dependencia,
      anuncio.responsable,
      anuncio.citaPromesa,
    ]
      .filter(Boolean)
      .join(' ')
  );
  return PI_TEXTO_RE.test(texto);
}
