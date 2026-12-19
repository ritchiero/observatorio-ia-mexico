// Constructores puros de JSON-LD para fichas de casos judiciales e iniciativas.
// Aplican siempre las capas editoriales locales (enriquecerCasoEditorial e
// indexarIniciativas) para garantizar coherencia entre API, UI y metadatos SEO.

import { enriquecerCasoEditorial } from '../data/casos-ia-editoriales.ts';
import { indexarIniciativas } from '../data/indice-editorial-16-dic.ts';
import { criteriosDelCaso, fechasJudicialesCaso, type CasoIA } from '../types/casos-ia.ts';
import { entidadDe } from './camaras.ts';

export const BASE_URL = 'https://www.observatorio-ia-mexico.com';
export const OG_IMAGE_URL = `${BASE_URL}/og-image.png`;

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const clip = (v: unknown, n: number): string => str(v).replace(/\s+/g, ' ').trim().slice(0, n);

const SPONSOR_ORGANIZACION =
  /^(comisi[oó]n|committee|senado|senate|c[áa]mara|chamber|congreso|congress|grupo parlamentario|ejecutivo|presidencia|secretar[ií]a|gobierno|poder\s)/i;

/** Serializa JSON-LD escapando `<` para evitar rupturas del bloque <script>. */
export function serializarJsonLd(payload: Record<string, unknown>): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

/** Aplica la capa editorial vigente a una iniciativa individual antes de generar SEO/JSON-LD. */
export function enriquecerIniciativaSeo(
  iniciativa: Record<string, unknown>,
  id?: string,
): Record<string, unknown> {
  const resolvedId = str(iniciativa.id) || id || '';
  if (!resolvedId) return iniciativa;
  const base = { ...iniciativa, id: resolvedId };
  const indexada = indexarIniciativas([base as { id: string; [key: string]: unknown }]).find(
    (item) => item.id === resolvedId,
  );
  return (indexada as Record<string, unknown> | undefined) ?? base;
}

export interface TraduccionCasoSeo {
  nombre?: string;
  resumen?: string;
}

/** Construye JSON-LD Schema.org Article para /casos-ia/[id] y /en/casos-ia/[id]. */
export function construirJsonLdCaso(
  caso: CasoIA,
  id: string,
  locale: 'es' | 'en' = 'es',
  traduccion?: TraduccionCasoSeo | null,
): Record<string, unknown> {
  const enriquecido = enriquecerCasoEditorial(caso);
  const criterios = criteriosDelCaso(enriquecido);
  const fechaPrincipal = fechasJudicialesCaso(enriquecido).principal?.fecha || undefined;
  const isEn = locale === 'en';
  const headline = (isEn ? traduccion?.nombre : undefined) ?? enriquecido.nombre;
  const description = clip(
    (isEn ? traduccion?.resumen : undefined) ?? enriquecido.resumen ?? '',
    300,
  );
  const canonicalPath = isEn ? `/en/casos-ia/${id}` : `/casos-ia/${id}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url: `${BASE_URL}${canonicalPath}`,
    identifier: enriquecido.expedienteActual || enriquecido.folio || id,
    inLanguage: isEn ? 'en-US' : 'es-MX',
    author: {
      '@type': 'Organization',
      name: enriquecido.tribunalActual || (isEn ? 'Mexican Judiciary' : 'Poder Judicial en México'),
    },
    publisher: { '@type': 'Organization', name: 'Observatorio IA México', url: BASE_URL },
    datePublished: fechaPrincipal,
    keywords: [
      isEn ? 'artificial intelligence' : 'inteligencia artificial',
      isEn ? 'law' : 'derecho',
      isEn ? 'Mexico' : 'México',
      enriquecido.materia,
      enriquecido.temaIA,
      ...criterios.map((c) => c.clave).filter(Boolean),
    ].filter(Boolean),
  };
}

export interface TraduccionIniciativaSeo {
  titulo?: string;
  descripcion?: string;
  proponente?: string;
}

/** Construye JSON-LD Schema.org Legislation para /legislacion/[id] y /en/legislacion/[id]. */
export function construirJsonLdIniciativa(
  iniciativa: Record<string, unknown>,
  id: string,
  locale: 'es' | 'en' = 'es',
  traduccion?: TraduccionIniciativaSeo | null,
): Record<string, unknown> | null {
  const i = enriquecerIniciativaSeo(iniciativa, id);
  if (!str(i.titulo)) return null;

  const isEn = locale === 'en';
  const rawStatus = (str(i.estatus) || str(i.status)).toLowerCase();
  const esVigente = /publicad|vigente/.test(rawStatus);
  const jurisdiccion = entidadDe(
    i as { entidadFederativa?: string; camara?: string; titulo?: string },
  );
  const legislationJurisdiction = isEn
    ? jurisdiccion === 'Federal'
      ? 'Mexico'
      : `${jurisdiccion}, Mexico`
    : jurisdiccion === 'Federal'
      ? 'México'
      : `${jurisdiccion}, México`;

  const proponente = str(isEn ? (traduccion?.proponente ?? i.proponente) : i.proponente).trim();
  const sponsorType = SPONSOR_ORGANIZACION.test(proponente) ? 'Organization' : 'Person';

  return {
    '@context': 'https://schema.org',
    '@type': 'Legislation',
    name: clip(isEn ? (traduccion?.titulo ?? i.titulo) : i.titulo, 160),
    description: clip(
      isEn ? (traduccion?.descripcion ?? i.descripcion ?? i.resumen) : (i.descripcion || i.resumen),
      300,
    ),
    legislationDate: str(i.fecha) || undefined,
    legislationJurisdiction,
    legislationType: esVigente ? 'Enacted' : 'Proposed',
    legislationLegalForce: esVigente ? 'InForce' : undefined,
    creativeWorkStatus: str(i.estatus) || str(i.status) || undefined,
    inLanguage: isEn ? 'en-US' : 'es-MX',
    sponsor: proponente ? { '@type': sponsorType, name: proponente } : undefined,
    publisher: { '@type': 'Organization', name: 'Observatorio IA México', url: BASE_URL },
    isBasedOn: str(i.urlGaceta) || undefined,
    mainEntityOfPage: isEn ? `${BASE_URL}/en/legislacion/${id}` : `${BASE_URL}/legislacion/${id}`,
  };
}
