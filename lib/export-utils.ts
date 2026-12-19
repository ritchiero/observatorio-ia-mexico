// Utilidades puras para exportación de datos abiertos (CSV/JSON CC-BY 4.0) y RSS 2.0.

import { ambitoAnuncio } from './anuncios-flujo.ts';
import { entidadDe } from './camaras.ts';
import { comisionDe, ordenamientoAfectado, temasUnificados, type IniciativaMetaInput } from './legislacion-meta.ts';
import { nivelConfianza } from './nivelConfianza.ts';
import { criteriosDelCaso, type CasoIA } from '../types/casos-ia.ts';

export const BASE_URL = 'https://www.observatorio-ia-mexico.com';
export const OPEN_DATA_LICENSE = 'CC-BY-4.0';
export const OPEN_DATA_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/** Neutraliza fórmulas de hoja de cálculo (OWASP CSV injection) y escapa comillas/delimitadores. */
export function sanitizarCeldaCsv(v: unknown): string {
  const plano = Array.isArray(v)
    ? v.map((x) => (x == null ? '' : String(x).trim())).filter(Boolean).join('; ')
    : v == null
    ? ''
    : String(v);
  let s = plano.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^[=+\-@]/.test(s)) {
    s = `'${s}`;
  }
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Escapa caracteres reservados para XML / RSS 2.0. */
export function escaparXml(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isoDate(v: unknown): string {
  if (!v) return '';
  if (typeof v === 'string') return v.slice(0, 10);
  if (typeof v === 'object' && typeof (v as { _seconds?: unknown })._seconds === 'number') {
    return new Date(((v as { _seconds: number })._seconds) * 1000).toISOString().slice(0, 10);
  }
  return '';
}

function primeraUrlValida(candidatas: Array<unknown>): string {
  for (const c of candidatas) {
    if (typeof c === 'string' && /^https?:\/\//i.test(c.trim())) {
      return c.trim();
    }
  }
  return '';
}

export const CAMPOS_ANUNCIOS = [
  'id',
  'folio',
  'titulo',
  'descripcion',
  'dependencia',
  'responsable',
  'status',
  'ambito',
  'nivelConfianza',
  'fechaAnuncio',
  'fechaPrometida',
  'fuentePrincipal',
  'fuentesCount',
  'updatedAt',
  'permalink',
] as const;

export function normalizarFilaAnuncio(row: Record<string, unknown>): Record<string, unknown> {
  const id = String(row.id ?? '');
  const fuentes = Array.isArray(row.fuentes) ? (row.fuentes as Array<{ url?: string }>) : [];
  const fuentePrincipal = primeraUrlValida([
    ...fuentes.map((f) => f?.url),
    row.fuenteOriginal,
  ]);
  const ambito = ambitoAnuncio({
    id,
    dependencia: String(row.dependencia ?? ''),
  });

  return {
    id,
    folio: String(row.folio ?? ''),
    titulo: String(row.titulo ?? ''),
    descripcion: String(row.descripcion ?? ''),
    dependencia: String(row.dependencia ?? ''),
    responsable: String(row.responsable ?? ''),
    status: String(row.status ?? ''),
    ambito,
    nivelConfianza: nivelConfianza(row),
    fechaAnuncio: isoDate(row.fechaAnuncio),
    fechaPrometida: isoDate(row.fechaPrometida),
    fuentePrincipal,
    fuentesCount: fuentes.length || (fuentePrincipal ? 1 : 0),
    updatedAt: isoDate(row.updatedAt),
    permalink: id ? `${BASE_URL}/anuncio/${id}` : '',
  };
}

export const CAMPOS_INICIATIVAS = [
  'id',
  'folio',
  'numero',
  'titulo',
  'descripcion',
  'proponente',
  'partido',
  'camara',
  'entidadFederativa',
  'legislatura',
  'tipo',
  'ordenamiento',
  'comision',
  'status',
  'tematicas',
  'estadoVerificacion',
  'nivelConfianza',
  'fecha',
  'urlGaceta',
  'urlPDF',
  'urlPDFBackup',
  'articuloSlug',
  'permalink',
] as const;

export function normalizarFilaIniciativa(row: Record<string, unknown>): Record<string, unknown> {
  const id = String(row.id ?? '');
  const metaInput = row as unknown as IniciativaMetaInput;
  const ord = ordenamientoAfectado(metaInput);
  const comision = comisionDe(metaInput) || '';
  const temas = temasUnificados(metaInput);
  const entidad =
    entidadDe({
      camara: typeof row.camara === 'string' ? row.camara : undefined,
      entidadFederativa: typeof row.entidadFederativa === 'string' ? row.entidadFederativa : undefined,
      legislatura: typeof row.legislatura === 'string' ? row.legislatura : undefined,
    }) || String(row.entidadFederativa ?? 'Federal');

  return {
    id,
    folio: String(row.folio ?? ''),
    numero: row.numero ?? '',
    titulo: String(row.titulo ?? ''),
    descripcion: String(row.resumen || row.descripcion || ''),
    proponente: String(row.proponente ?? ''),
    partido: String(row.partido ?? ''),
    camara: String(row.camara ?? ''),
    entidadFederativa: entidad,
    legislatura: String(row.legislatura ?? ''),
    tipo: String(row.tipo ?? ''),
    ordenamiento: ord.labelEs,
    comision,
    status: String(row.status ?? row.estatus ?? ''),
    tematicas: temas,
    estadoVerificacion: String(row.estadoVerificacion ?? ''),
    nivelConfianza: nivelConfianza(row),
    fecha: isoDate(row.fecha),
    urlGaceta: primeraUrlValida([row.urlGaceta]),
    urlPDF: primeraUrlValida([row.urlPDF]),
    urlPDFBackup: primeraUrlValida([row.urlPDFBackup]),
    articuloSlug: String(row.articuloSlug ?? ''),
    permalink: id ? `${BASE_URL}/legislacion/${id}` : '',
  };
}

export const CAMPOS_CASOS = [
  'id',
  'folio',
  'nombre',
  'expedienteActual',
  'tribunalActual',
  'estado',
  'materia',
  'temaIA',
  'resumen',
  'elementoIA',
  'tieneCriterio',
  'tiposCriterio',
  'registrosSJF',
  'fechaReferencia',
  'nivelConfianza',
  'urlDocumentoPrincipal',
  'permalink',
] as const;

export function normalizarFilaCaso(row: Record<string, unknown>): Record<string, unknown> {
  const id = String(row.id ?? '');
  const caso = row as unknown as CasoIA;
  const criterios = criteriosDelCaso(caso);
  const docs = Array.isArray(row.documentos) ? (row.documentos as Array<{ url?: string }>) : [];
  const fuentes = Array.isArray(row.fuentes) ? (row.fuentes as Array<{ url?: string }>) : [];
  const insts = Array.isArray(row.instancias)
    ? (row.instancias as Array<{ documentos?: Array<{ url?: string }> }>)
    : [];
  const urlDocumentoPrincipal = primeraUrlValida([
    ...docs.map((d) => d?.url),
    ...insts.flatMap((i) => (i?.documentos ?? []).map((d) => d?.url)),
    ...fuentes.map((f) => f?.url),
  ]);

  return {
    id,
    folio: String(row.folio ?? ''),
    nombre: String(row.nombre ?? ''),
    expedienteActual: String(row.expedienteActual ?? ''),
    tribunalActual: String(row.tribunalActual ?? ''),
    estado: String(row.estado ?? ''),
    materia: String(row.materia ?? ''),
    temaIA: String(row.temaIA ?? ''),
    resumen: String(row.resumen ?? ''),
    elementoIA: String(row.elementoIA ?? ''),
    tieneCriterio: criterios.length > 0,
    tiposCriterio: [...new Set(criterios.map((c) => c.tipo).filter(Boolean))],
    registrosSJF: [...new Set(criterios.map((c) => c.registro).filter((r) => Boolean(r && /^\d{5,8}$/.test(r.trim()))))],
    fechaReferencia:
      isoDate(row.fechaReferencia) ||
      isoDate(row.fechaActualizacion) ||
      isoDate(row.fechaCreacion),
    nivelConfianza: nivelConfianza(row),
    urlDocumentoPrincipal,
    permalink: id ? `${BASE_URL}/casos-ia/${id}` : '',
  };
}
