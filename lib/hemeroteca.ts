import { agregarCasosEditoriales } from '@/data/casos-ia-editoriales';
import type { CasoIA } from '@/types/casos-ia';
import { precedentArt } from './precedent-art';
import { archivoArt } from './hemeroteca-art';
// Hemeroteca: capa de datos + render de los artículos MD (server-side, indexable).
// Los artículos viven en Firestore (campo `articuloMD`) y se exponen vía /api/iniciativas.
import { traduccionIniciativa, traduccionArticulo, traduccionAnuncio, traduccionCaso } from './i18n/traducciones';
import { ZONA_FECHAS } from '@/lib/utils';
import { tematicaEn } from './i18n/labels-en';

// Fuente de datos: SIEMPRE el API público de producción. Es contenido publicado,
// y así el render en build-time funciona (la URL propia del deployment no está
// viva durante `next build`, lo que dejaba el índice vacío).
export const CANONICAL_BASE = 'https://www.observatorio-ia-mexico.com';

export type ColeccionArchivo = 'legislacion' | 'casos' | 'anuncios';

export interface FichaHemeroteca {
  coleccion: ColeccionArchivo;
  id: string;
  slug: string;
  titulo: string;
  resumen: string;
  md: string;
  analisisSustantivo?: boolean;
  fecha?: string;
  ultimaActividad?: string;
  camara?: string;
  proponente?: string;
  partido?: string;
  estatus?: string;
  tipo?: string;
  urlGaceta?: string;
  urlPDF?: string;
  copiaRespaldo?: string;
  tematicas?: string[];
  numero?: number;
}

interface IniciativaRecord {
  id: string;
  numero?: number;
  titulo?: string;
  resumen?: string;
  descripcion?: string;
  fecha?: string;
  updatedAt?: string;
  eventos?: Array<{ fecha?: string }>;
  camara?: string;
  proponente?: string;
  partido?: string;
  status?: string;
  estatus?: string;
  tipo?: string;
  tematicas?: string[];
  urlGaceta?: string;
  urlPDF?: string;
  urlPDFBackup?: string;
  articuloMD?: string;
  articuloSlug?: string;
  articuloResumen?: string;
  fuentes?: Array<{ url?: string; tipo?: string }>;
}

function linkPublico(v?: string): string | undefined {
  if (!v || typeof v !== 'string') return;
  try {
    const u = new URL(v);
    if (/^https?:$/.test(u.protocol) && !u.username && !u.password) return u.href;
  } catch { /* Ignore malformed source URLs. */ }
}

function idPublico(v: string) {
  return typeof v === 'string' && /^[a-zA-Z0-9_-]{1,160}$/.test(v);
}

export function esAnalisisSustantivo(md?: string): boolean {
  if (!md || typeof md !== 'string') return false;
  const body = stripFrontmatter(md)
    .replace(/^#{1,6}\s+.*$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return body.length >= 400;
}

function fechaMasRecienteIniciativa(i: IniciativaRecord): string | undefined {
  const fechas: string[] = [];
  if (Array.isArray(i.eventos)) {
    for (const ev of i.eventos) {
      if (ev?.fecha && Number.isFinite(Date.parse(ev.fecha))) fechas.push(ev.fecha);
    }
  }
  if (i.updatedAt && Number.isFinite(Date.parse(i.updatedAt))) fechas.push(i.updatedAt);
  if (i.fecha && Number.isFinite(Date.parse(i.fecha))) fechas.push(i.fecha);
  if (!fechas.length) return i.fecha;
  fechas.sort((a, b) => Date.parse(b) - Date.parse(a));
  return fechas[0];
}

function toFicha(i: IniciativaRecord): FichaHemeroteca {
  const analizada = Boolean(i.articuloMD?.trim() && i.articuloSlug?.trim());
  const resumenBase = (i.articuloResumen || i.resumen || i.descripcion || '').trim();
  return {
    id: i.id,
    coleccion: 'legislacion',
    slug: analizada ? i.articuloSlug! : `documento-${i.id}`,
    titulo: i.titulo ?? '',
    resumen: analizada ? resumenBase : (i.resumen || i.descripcion || '').trim(),
    md: analizada ? i.articuloMD! : '',
    analisisSustantivo: analizada ? esAnalisisSustantivo(i.articuloMD) : false,
    fecha: i.fecha,
    ultimaActividad: fechaMasRecienteIniciativa(i),
    camara: i.camara,
    proponente: i.proponente,
    partido: i.partido,
    estatus: i.estatus ?? i.status,
    tipo: i.tipo,
    urlGaceta: linkPublico(i.urlGaceta) ?? (Array.isArray(i.fuentes) ? i.fuentes.map(x => linkPublico(x?.url)).find(Boolean) : undefined),
    urlPDF: linkPublico(i.urlPDF),
    copiaRespaldo: linkPublico(i.urlPDFBackup),
    tematicas: Array.isArray(i.tematicas) ? i.tematicas : undefined,
    numero: typeof i.numero === 'number' ? i.numero : undefined,
  };
}

interface CasoRecord {
  id: string; nombre?: string; resumen?: string; tribunalActual?: string;
  estado?: string; fechaReferencia?: string; fechaCreacion?: string; materia?: string; temaIA?: string; oculto?: boolean;
}
interface AnuncioRecord {
  id: string; titulo?: string; descripcion?: string; dependencia?: string; status?: string;
  fechaAnuncio?: string; fuenteOriginal?: string; oculto?: boolean; estadoRevision?: string;
}

async function fetchPublic<T>(endpoint: string, keys: string[]): Promise<T[] | null> {
  try {
    const r = await fetch(`${CANONICAL_BASE}/api/${endpoint}`, { next: { revalidate: 120 } });
    if (!r.ok) return null;
    const d = await r.json();
    const items = keys.map(k => d?.[k]).find(Array.isArray);
    return items ?? null;
  } catch {
    return null;
  }
}

export async function getFichas(): Promise<FichaHemeroteca[]> {
  const items = await fetchPublic<IniciativaRecord>('iniciativas', ['data', 'iniciativas']);
  return iniciativasArchivo(items ?? []);
}

function iniciativasArchivo(items: IniciativaRecord[]) {
  return items.filter(i => i?.titulo && idPublico(i.id)).map(toFicha)
    .filter(i => i.md || i.urlGaceta || i.urlPDF || i.copiaRespaldo)
    .sort((a,b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));
}

export async function getArchivo(locale: 'es' | 'en' = 'es') {
  const [iniciativas, casos, anuncios] = await Promise.all([
    fetchPublic<IniciativaRecord>('iniciativas', ['data', 'iniciativas']),
    fetchPublic<CasoRecord>('casos-ia', ['casos']),
    fetchPublic<AnuncioRecord>('anuncios', ['anuncios']),
  ]);
  const legislacion = iniciativasArchivo(iniciativas ?? []);
  const casosArchivo = (agregarCasosEditoriales((casos ?? []) as CasoIA[]) as CasoRecord[]).filter(c => c?.nombre && idPublico(c.id) && !c.oculto).map((c): FichaHemeroteca => ({
    id: c.id, coleccion: 'casos', slug: `caso-${c.id}`, titulo: c.nombre!,
    resumen: c.resumen ?? '', md: '', camara: c.tribunalActual,
    estatus: c.estado, tematicas: [c.materia, c.temaIA].filter((t): t is string => Boolean(t)),
    // El alta de la ficha no equivale a la fecha de resolución.
    fecha: c.fechaReferencia ?? c.fechaCreacion,
  }));
  const anunciosArchivo = (anuncios ?? []).filter(a => a?.titulo && idPublico(a.id) && !a.oculto &&
    (!a.estadoRevision || a.estadoRevision === 'publicado')).map((a): FichaHemeroteca => ({
    id: a.id, coleccion: 'anuncios', slug: `anuncio-${a.id}`, titulo: a.titulo!,
    resumen: a.descripcion ?? '', md: '', camara: a.dependencia, fecha: a.fechaAnuncio,
    estatus: a.status, urlGaceta: linkPublico(a.fuenteOriginal),
  }));
  const fichas = [...legislacion, ...casosArchivo, ...anunciosArchivo]
    .sort((a,b) => (b.fecha ?? '').localeCompare(a.fecha ?? ''));
  return { fichas: locale === 'en' ? fichas.map(aplicarTraduccionEn) : fichas,
    parcial: iniciativas === null || casos === null || anuncios === null };
}

export async function getFicha(slug: string): Promise<FichaHemeroteca | null> {
  const fichas = await getFichas();
  return fichas.find((f) => f.slug === slug)
    ?? fichas.find((f) => `documento-${f.id}` === slug) ?? null;
}

// --- Overlay EN: mismas fichas, título/resumen/artículo traducidos cuando existen ---

function aplicarTraduccionEn(f: FichaHemeroteca): FichaHemeroteca {
  if (f.coleccion === 'casos') {
    const t = traduccionCaso(f.id);
    return { ...f, titulo: t?.nombre ?? f.titulo, resumen: t?.resumen ?? f.resumen };
  }
  if (f.coleccion === 'anuncios') {
    const t = traduccionAnuncio(f.id);
    return { ...f, titulo: t?.titulo ?? f.titulo, resumen: t?.descripcion ?? f.resumen };
  }
  const tIniciativa = traduccionIniciativa(f.id);
  const tArticulo = traduccionArticulo(f.id);
  if (!tIniciativa && !tArticulo) return f;
  return {
    ...f,
    titulo: tIniciativa?.titulo ?? f.titulo,
    resumen: (f.md && tArticulo?.articuloResumen) || f.resumen,
    md: (f.md && tArticulo?.articuloMD) || f.md,
  };
}

/** Mismo catálogo que getFichas(), con overlay de traducción EN cuando exista. */
export async function getFichasEn(): Promise<FichaHemeroteca[]> {
  const fichas = await getFichas();
  return fichas.map(aplicarTraduccionEn);
}

export async function getFichaEn(slug: string): Promise<FichaHemeroteca | null> {
  const f = await getFicha(slug);
  return f ? aplicarTraduccionEn(f) : null;
}

// --- Render de Markdown acotado (server-side, sin dependencias) ---
// Gramática soportada (la que generan nuestros artículos): frontmatter YAML,
// #/##/### encabezados, **negrita**, *cursiva*, [texto](url), > cita, - lista, --- regla.

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(s: string): string {
  let out = escapeHtml(s);
  // enlaces [texto](url) — solo http(s) por seguridad
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_m, t, u) => `<a href="${u}" rel="noopener">${t}</a>`);
  // negrita **texto**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // cursiva *texto*
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return out;
}

export function stripFrontmatter(md: string): string {
  if (md.startsWith('---')) {
    const end = md.indexOf('\n---', 3);
    if (end !== -1) return md.slice(md.indexOf('\n', end + 1) + 1);
  }
  return md;
}

/** Convierte el cuerpo (sin frontmatter) del artículo a HTML. Contenido propio y confiable. */
export function renderMarkdown(md: string): string {
  const lines = stripFrontmatter(md).split('\n');
  const html: string[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flushPara = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushList = () => { if (list.length) { html.push(`<ul>${list.map((li) => `<li>${inline(li)}</li>`).join('')}</ul>`); list = []; } };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) { flushPara(); flushList(); continue; }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { flushPara(); flushList(); const n = h[1].length; html.push(`<h${n}>${inline(h[2])}</h${n}>`); continue; }
    if (/^---+$/.test(line)) { flushPara(); flushList(); html.push('<hr/>'); continue; }
    if (/^>\s?/.test(line)) { flushPara(); flushList(); html.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`); continue; }
    if (/^[-*]\s+/.test(line)) { flushPara(); list.push(line.replace(/^[-*]\s+/, '')); continue; }
    flushList(); para.push(line.trim());
  }
  flushPara(); flushList();
  return html.join('\n');
}

// --- SEO: título, descripción y datos estructurados (ganar el clic en Google) ---

/** Limpia el '..' accidental y normaliza espacios. */
export function clean(s: string): string {
  return (s ?? '').replace(/\.{2,}$/, '.').replace(/\s+/g, ' ').trim();
}

/** Recorta por palabra a `max` chars, limpia signos y palabras funcionales colgantes. */
function recorta(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.lastIndexOf(' ', max);
  let r = s.slice(0, cut > 0 ? cut : max).replace(/[\s·:,.–—-]+$/, '');
  let prev = '';
  while (r !== prev) {
    prev = r;
    r = r.replace(/\s+(y|e|o|u|de|del|la|el|los|las|en|con|para|a|al|que|una|un|su|sus|por|sobre)$/i, '');
  }
  return r;
}

function anio(fecha?: string): string {
  if (!fecha) return '';
  const y = new Date(fecha).getFullYear();
  return Number.isFinite(y) ? String(y) : '';
}

/** <title> ≤60 chars, keyword al frente, marca en el sufijo (NO duplicada). */
export function buildTitle(f: FichaHemeroteca): string {
  const y = anio(f.fecha);
  const sufijo = ` · Iniciativa${f.camara ? ' ' + f.camara : ''}${y ? ' ' + y : ''}`;
  return recorta(f.titulo, Math.max(24, 60 - sufijo.length)) + sufijo;
}

/** Meta description ≤155 chars: dato al frente, autoría si cabe entera, CTA verificable. */
export function buildDescription(f: FichaHemeroteca): string {
  const CTA = ' Texto oficial y PDF.';
  const who = f.proponente ? ` ${f.proponente}${f.partido ? ` (${f.partido})` : ''}.` : '';
  const base = clean(f.resumen);
  const conAutor = clean(base + who);
  if ((conAutor + CTA).length <= 155) return conAutor + CTA;
  // No cabe la autoría entera: mejor un resumen limpio con elipsis que pegar el nombre a media frase.
  const room = 155 - CTA.length;
  if (base.length <= room) return base + CTA;
  return recorta(base, room - 1) + '…' + CTA;
}

/** JSON-LD @graph (Article + Legislation + BreadcrumbList) — resultados enriquecidos. */
export function jsonLdGraph(f: FichaHemeroteca): string {
  const url = `${CANONICAL_BASE}/hemeroteca/${f.slug}`;
  const img = `${CANONICAL_BASE}/og-image.png`;
  const org = { '@type': 'Organization', name: 'Observatorio IA México', url: CANONICAL_BASE };
  const temas = (f.tematicas ?? []).map((t) => t.replace(/_/g, ' '));
  const article = {
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: recorta(f.titulo, 110),
    name: f.titulo,
    description: clean(f.resumen),
    inLanguage: 'es-MX',
    isAccessibleForFree: true,
    datePublished: f.fecha,
    dateModified: f.fecha,
    image: [img],
    author: org,
    publisher: { ...org, logo: { '@type': 'ImageObject', url: img } },
    isBasedOn: f.urlGaceta || undefined,
    citation: f.urlGaceta || undefined,
    about: [{ '@type': 'Thing', name: 'Inteligencia artificial' }, ...temas.map((t) => ({ '@type': 'Thing', name: t }))],
    keywords: temas.join(', ') || undefined,
    creativeWorkStatus: f.estatus,
    associatedMedia: f.copiaRespaldo
      ? { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: f.copiaRespaldo }
      : undefined,
  };
  const legislation = {
    '@type': 'Legislation',
    '@id': `${url}#legislation`,
    name: f.titulo,
    legislationType: 'Bill',
    legislationDate: f.fecha,
    legislationJurisdiction: { '@type': 'AdministrativeArea', name: 'México' },
    legislationLegalForce: f.estatus === 'vigente' ? 'InForce' : undefined,
    legislationIdentifier: f.numero ? `Iniciativa ${f.numero}` : undefined,
    legislationPassedBy: f.camara ? { '@type': 'GovernmentOrganization', name: f.camara } : undefined,
    legislationResponsible: f.proponente ? { '@type': 'Person', name: f.proponente } : undefined,
    creator: f.proponente ? { '@type': 'Person', name: f.proponente } : undefined,
    inLanguage: 'es-MX',
    url: f.urlGaceta || undefined,
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: CANONICAL_BASE },
      { '@type': 'ListItem', position: 2, name: 'Hemeroteca', item: `${CANONICAL_BASE}/hemeroteca` },
      { '@type': 'ListItem', position: 3, name: f.titulo },
    ],
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [article, legislation, breadcrumb] });
}

/** Versión EN de buildTitle: mismo recorte a 60 chars, sufijo en inglés. */
export function buildTitleEn(f: FichaHemeroteca): string {
  const y = anio(f.fecha);
  const sufijo = ` · ${f.camara ? f.camara + ' ' : ''}Bill${y ? ' ' + y : ''}`;
  return recorta(f.titulo, Math.max(24, 60 - sufijo.length)) + sufijo;
}

/** Versión EN de buildDescription: mismo recorte a 155 chars. */
export function buildDescriptionEn(f: FichaHemeroteca): string {
  const CTA = ' Official text and PDF.';
  const who = f.proponente ? ` Sponsored by ${f.proponente}${f.partido ? ` (${f.partido})` : ''}.` : '';
  const base = clean(f.resumen);
  const conAutor = clean(base + who);
  if ((conAutor + CTA).length <= 155) return conAutor + CTA;
  const room = 155 - CTA.length;
  if (base.length <= room) return base + CTA;
  return recorta(base, room - 1) + '…' + CTA;
}

/** Versión EN de jsonLdGraph: mismo @graph, inLanguage en-US, breadcrumb en inglés. */
export function jsonLdGraphEn(f: FichaHemeroteca): string {
  const url = `${CANONICAL_BASE}/en/hemeroteca/${f.slug}`;
  const img = `${CANONICAL_BASE}/og-image.png`;
  const org = { '@type': 'Organization', name: 'Observatorio IA México', url: CANONICAL_BASE };
  const temas = (f.tematicas ?? []).map((t) => t.replace(/_/g, ' '));
  const article = {
    '@type': 'Article',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    headline: recorta(f.titulo, 110),
    name: f.titulo,
    description: clean(f.resumen),
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    datePublished: f.fecha,
    dateModified: f.fecha,
    image: [img],
    author: org,
    publisher: { ...org, logo: { '@type': 'ImageObject', url: img } },
    isBasedOn: f.urlGaceta || undefined,
    citation: f.urlGaceta || undefined,
    about: [{ '@type': 'Thing', name: 'Artificial intelligence' }, ...temas.map((t) => ({ '@type': 'Thing', name: t }))],
    keywords: temas.join(', ') || undefined,
    creativeWorkStatus: f.estatus,
    associatedMedia: f.copiaRespaldo
      ? { '@type': 'MediaObject', encodingFormat: 'application/pdf', contentUrl: f.copiaRespaldo }
      : undefined,
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_BASE}/en` },
      { '@type': 'ListItem', position: 2, name: 'Archive', item: `${CANONICAL_BASE}/en/hemeroteca` },
      { '@type': 'ListItem', position: 3, name: f.titulo },
    ],
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [article, breadcrumb] });
}

// --- Clasificador: materia, cámara, estatus, año (para filtros y facetas) ---

const MATERIA_REGLAS: Array<[string, RegExp]> = [
  ['Deepfakes y violencia digital', /deepfake|violencia|pornograf|usurpac|proteccion_menores|proteccion_mujeres|delitos_sexuales/],
  ['Justicia y proceso', /judicial|amparo|supervision_humana|justicia|procedimiento|responsabilidades|juicios_mercantiles|impugnacion/],
  ['Datos y ciberseguridad', /privacidad|proteccion_datos|cibersegur|ciberdelin|delitos_inform|delitos_digit|\bseguridad\b/],
  ['Propiedad intelectual', /derechos_autor|propiedad_intelectual/],
  ['Educación', /educacion/],
  ['Salud', /salud/],
  ['Trabajo', /laboral|trabajo/],
  ['Neuroderechos', /neuroderechos/],
  ['Reforma constitucional', /reforma_constitucional|facultades_congreso/],
  ['Regulación general', /regulacion_general|agencia_reguladora|clasificacion_riesgos|etica|uso_responsable|marco_institucional|transparencia|gobierno_digital|inteligencia_artificial/],
];

export function materiaDe(f: { tematicas?: string[]; titulo?: string }): string {
  const t = ((f.tematicas ?? []).join(' ') + ' ' + (f.titulo ?? '')).toLowerCase();
  for (const [label, re] of MATERIA_REGLAS) if (re.test(t)) return label;
  return 'Otros';
}

export function camaraGrupo(c?: string): string {
  const s = (c ?? '').toLowerCase();
  if (s.includes('diputad')) return 'Diputados';
  if (s.includes('senad')) return 'Senado';
  if (!s) return 'Otro';
  return 'Congresos locales';
}

export function estatusGrupo(e?: string): string {
  const s = (e ?? '').toLowerCase();
  if (/aprob|publicad|vigente/.test(s)) return 'Aprobada';
  if (/desech|archiv|abandon|rechaz|desist/.test(s)) return 'Inactiva';
  return 'En trámite';
}

export function anioDe(fecha?: string): string {
  if (!fecha) return '';
  const y = new Date(fecha).getFullYear();
  return Number.isFinite(y) ? String(y) : '';
}

export interface Faceta { valor: string; n: number; }
export interface FacetasHemeroteca { materia: Faceta[]; camara: Faceta[]; estatus: Faceta[]; anio: Faceta[]; }

export function facetasDe(fichas: FichaHemeroteca[]): FacetasHemeroteca {
  const cuenta = (fn: (f: FichaHemeroteca) => string) => {
    const m = new Map<string, number>();
    for (const f of fichas) { const v = fn(f); if (v) m.set(v, (m.get(v) ?? 0) + 1); }
    return [...m.entries()].map(([valor, n]) => ({ valor, n })).sort((a, b) => b.n - a.n);
  };
  return {
    materia: cuenta((f) => materiaDe(f)),
    camara: cuenta((f) => camaraGrupo(f.camara)),
    estatus: cuenta((f) => estatusGrupo(f.estatus)),
    anio: cuenta((f) => anioDe(f.fecha)).sort((a, b) => b.valor.localeCompare(a.valor)),
  };
}

// --- Presentación de las filas (estilo hemeroteca legal) ---

export type Tono = 'green' | 'blue' | 'amber' | 'red' | 'violet' | 'slate';

const DIAS_SIN_ACTUALIZACION = 365;

function diasDesde(fecha?: string): number | null {
  if (!fecha) return null;
  const d = new Date(fecha);
  if (!Number.isFinite(d.getTime())) return null;
  return Math.floor((Date.now() - d.getTime()) / 86_400_000);
}

export function estatusLegible(estatus?: string): string {
  const s = (estatus ?? '').trim();
  if (!s) return '';
  const labels: Record<string, string> = {
    aprobada: 'Aprobada',
    archivada: 'Archivada',
    desechada_termino: 'Desechada por término',
    en_comisiones: 'En comisiones',
    sin_turno_confirmado: 'Sin turno confirmado',
    en_discusion: 'En discusión',
    en_elaboracion: 'En elaboración',
    en_proceso: 'En proceso',
    presentada: 'Presentada',
    prometido: 'Prometido',
    operando: 'Operando',
    en_desarrollo: 'En desarrollo',
    incumplido: 'Incumplido',
    concluido: 'Concluido',
    presentado: 'Presentado',
    publicada: 'Publicada',
    recibida: 'Recibida',
    rechazada: 'Rechazada',
    turnada: 'Turnada',
  };
  return labels[s.toLowerCase()] ?? s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function vigenciaDe(estatus?: string, fecha?: string): { label: string; tono: Tono } {
  const s = (estatus ?? '').toLowerCase();
  if (/vigente|operando/.test(s)) return { label: 'Vigente', tono: 'green' };
  if (s === 'publicada') return { label: 'Publicada', tono: 'green' };
  if (s === 'aprobada') return { label: 'Aprobada', tono: 'green' };
  if (/derog|abrog/.test(s)) return { label: 'Derogado', tono: 'red' };
  if (/desech|archiv|abandon|desist|rechaz/.test(s)) return { label: 'Histórico', tono: 'amber' };
  const dias = diasDesde(fecha);
  if (dias !== null && dias > DIAS_SIN_ACTUALIZACION) return { label: 'Sin actualización reciente', tono: 'slate' };
  return { label: 'En seguimiento', tono: 'blue' };
}

export function organoDe(camara?: string, contexto?: string): { label: string; icono: string; tono: Tono } {
  const local = congresoLocalDetectado(camara, contexto);
  if (local) return { label: local.label, icono: 'map-pin', tono: 'slate' };
  const s = (camara ?? '').toLowerCase();
  if (s.includes('diputad')) return { label: 'Cámara de Diputados', icono: 'landmark', tono: 'green' };
  if (s.includes('senad')) return { label: 'Cámara de Senadores', icono: 'landmark', tono: 'amber' };
  if (s.includes('corte') || s.includes('scjn') || s.includes('judicial') || s.includes('tribunal')) return { label: 'Poder Judicial', icono: 'scale', tono: 'blue' };
  if (s.includes('ejecutiv') || s.includes('presidencia') || s.includes('secretar')) return { label: 'Poder Ejecutivo', icono: 'building', tono: 'violet' };
  if (!s) return { label: 'Legislativo', icono: 'landmark', tono: 'slate' };
  return { label: camara as string, icono: 'map-pin', tono: 'slate' };
}

function textoNormalizado(...partes: Array<string | undefined>): string {
  return partes
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function congresoLocalDetectado(camara?: string, contexto?: string): { label: string; logo: string } | undefined {
  const s = textoNormalizado(camara, contexto);
  if (!s) return undefined;
  if (s.includes('estado de mexico') || s.includes('edomex') || s.includes('mexiquense')) {
    return { label: 'Congreso del Estado de México', logo: '/logos/congreso-edomex.svg' };
  }
  if (s.includes('oaxaca')) return { label: 'Congreso del Estado de Oaxaca', logo: '/logos/congreso-oaxaca.svg' };
  if (s.includes('cdmx') || s.includes('ciudad de mexico')) {
    return { label: 'Congreso de la Ciudad de México', logo: '/logos/congreso-cdmx.svg' };
  }
  return undefined;
}

export function logoDeOrgano(camara?: string, contexto?: string): string | undefined {
  const local = congresoLocalDetectado(camara, contexto);
  if (local) return local.logo;
  const s = textoNormalizado(camara);
  if (!s) return undefined;
  if (s.includes('diputad')) return '/logos/camara-diputados.svg';
  if (s.includes('senad')) return '/logos/senado.jpg';
  if (s.includes('cdmx') || s.includes('ciudad de mexico')) return '/logos/congreso-cdmx.svg';
  if (s.includes('estado de mexico') || s.includes('edomex') || s.includes('mexiquense')) return '/logos/congreso-edomex.svg';
  if (s.includes('michoacan')) return '/logos/congreso-michoacan.png';
  if (s.includes('oaxaca')) return '/logos/congreso-oaxaca.svg';
  if (s.includes('chihuahua')) return '/logos/congreso-chihuahua.png';
  if (s.includes('queretaro')) return '/logos/congreso-queretaro.png';
  if (s.includes('yucatan')) return '/logos/congreso-yucatan.png';
  if (s.includes('guanajuato')) return '/logos/congreso-guanajuato.png';
  if (s.includes('campeche')) return '/logos/congreso-campeche.png';
  if (s.includes('quintana roo')) return '/logos/congreso-quintana-roo.svg';
  if (s.includes('corte') || s.includes('scjn')) return '/logos/scjn.png';
  if (s.includes('judicial') || s.includes('tribunal') || s.includes('juzgado')) return '/logos/pjf.svg';
  if (s.includes('presidencia')) return '/logos/presidencia.jpg';
  if (s.includes('economia')) return '/logos/economia.png';
  if (s.includes('educacion') || s.includes('sep')) return '/logos/sep.png';
  if (s.includes('cultura')) return '/logos/secretaria-cultura.svg';
  if (s.includes('salud')) return '/logos/secretaria-salud.png';
  if (s.includes('atdt') || s.includes('transformacion digital')) return '/logos/atdt.svg';
  if (s.includes('secihti') || s.includes('ciencia')) return '/logos/secihti.svg';
  return undefined;
}

export function jurisdiccionDe(camara?: string): string {
  const g = camaraGrupo(camara);
  if (g === 'Diputados' || g === 'Senado') return 'Federal';
  if (g === 'Congresos locales') return 'Local';
  return 'Institucional';
}

export function tipoEtiqueta(tipo?: string, estatus?: string): string {
  const t = (tipo ?? '').toLowerCase();
  if (t.includes('punto')) return 'Punto de acuerdo';
  if (t.includes('constitucional')) return 'Reforma constitucional';
  if (/aprob|publicad/.test((estatus ?? '').toLowerCase()) && t.startsWith('ley')) return 'Ley';
  if (t.startsWith('reforma')) return 'Reforma';
  if (t.startsWith('ley')) return 'Iniciativa de ley';
  return 'Iniciativa';
}

export interface ItemHemeroteca {
  coleccion: ColeccionArchivo; analizada: boolean; analisisSustantivo: boolean; destino?: string;
  id: string; slug: string; titulo: string; resumen: string; arte: string;
  fecha?: string; anio: string; fechaLegible: string;
  materia: string; camaraGrupo: string;
  jurisdiccion: string;
  organoLabel: string; organoIcono: string; organoTono: Tono; organoLogo?: string;
  tipoLabel: string; vigenciaLabel: string; vigenciaTono: Tono;
  estatusFuente?: string; estatusFuenteLabel?: string;
  proponente?: string; camara?: string; numero?: number;
  tags: string[]; tagsExtra: number;
  urlGaceta?: string; urlPDF?: string; copiaRespaldo?: string; texto: string;
}

const _norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function vigenciaDeColeccion(f: FichaHemeroteca): { label: string; tono: Tono } {
  if (f.coleccion === 'legislacion') {
    return vigenciaDe(f.estatus, f.ultimaActividad || f.fecha);
  }
  const s = (f.estatus ?? '').toLowerCase();
  if (f.coleccion === 'casos') {
    return s === 'resuelto'
      ? { label: 'Resuelto', tono: 'green' }
      : { label: 'En seguimiento', tono: 'blue' };
  }
  if (s === 'operando') return { label: 'Vigente', tono: 'green' };
  if (s === 'concluido') return { label: 'Concluido', tono: 'green' };
  if (s === 'incumplido' || s === 'abandonado') return { label: 'Histórico', tono: 'amber' };
  return { label: 'En seguimiento', tono: 'blue' };
}

export function toItem(f: FichaHemeroteca): ItemHemeroteca {
  const contexto = [f.titulo, f.resumen, f.proponente].filter(Boolean).join(' ');
  const org = organoDe(f.camara, contexto);
  const vig = vigenciaDeColeccion(f);
  const temas = (f.tematicas ?? []).map((t) => t.replace(/_/g, ' '));
  let fechaLegible = '';
  try { if (f.fecha) fechaLegible = new Date(f.fecha).toLocaleDateString('es-MX', { timeZone: zonaParaFecha(f.fecha), day: 'numeric', month: 'short', year: 'numeric' }); } catch { /* */ }
  const sustantivo = typeof f.analisisSustantivo === 'boolean' ? f.analisisSustantivo : esAnalisisSustantivo(f.md);
  return {
    coleccion: f.coleccion, analizada: Boolean(f.md), analisisSustantivo: sustantivo,
    destino: f.coleccion === 'casos' ? `/casos-ia/${f.id}` : f.coleccion === 'anuncios' ? `/anuncio/${f.id}` : undefined,
    id: f.id, slug: f.slug, titulo: f.titulo, resumen: clean(f.resumen).slice(0, 520),
    arte: f.coleccion === 'casos' ? (precedentArt(f.id) === 'archive' ? '' : `/precedentes/${precedentArt(f.id)}.webp`) : archivoArt(f),
    fecha: f.fecha, anio: anioDe(f.fecha), fechaLegible,
    materia: materiaDe(f), camaraGrupo: f.coleccion === 'casos' ? 'Poder Judicial' : f.coleccion === 'anuncios' ? 'Instituciones' : camaraGrupo(f.camara),
    jurisdiccion: jurisdiccionDe(f.camara),
    organoLabel: org.label, organoIcono: org.icono, organoTono: org.tono, organoLogo: logoDeOrgano(f.camara, contexto),
    tipoLabel: tipoEtiqueta(f.tipo, f.estatus),
    vigenciaLabel: vig.label, vigenciaTono: vig.tono,
    estatusFuente: f.estatus,
    estatusFuenteLabel: estatusLegible(f.estatus),
    proponente: f.proponente, camara: f.camara, numero: f.numero,
    tags: temas.slice(0, 3), tagsExtra: Math.max(0, temas.length - 3),
    urlGaceta: f.urlGaceta, urlPDF: f.urlPDF, copiaRespaldo: f.copiaRespaldo,
    texto: _norm([f.titulo, f.resumen, f.proponente, f.camara, temas.join(' ')].filter(Boolean).join(' ')),
  };
}

// --- Labels EN de presentación (misma clasificación por regex, texto en inglés) ---

const ORGANO_EN: Record<string, string> = {
  'Cámara de Diputados': 'Chamber of Deputies',
  'Cámara de Senadores': 'Senate',
  'Poder Judicial': 'Judiciary',
  'Poder Ejecutivo': 'Executive Branch',
  'Legislativo': 'Legislature',
  'Congreso del Estado de México': 'Congress of the State of Mexico',
  'Congreso del Estado de Oaxaca': 'Congress of the State of Oaxaca',
  'Congreso de la Ciudad de México': 'Mexico City Congress',
};
const VIGENCIA_EN: Record<string, string> = {
  Vigente: 'In force',
  Aprobada: 'Approved',
  Publicada: 'Published',
  Resuelto: 'Resolved',
  Concluido: 'Completed',
  Derogado: 'Repealed',
  Histórico: 'Historical',
  'Sin actualización reciente': 'No recent update',
  'En seguimiento': 'Under review',
};
const TIPO_EN: Record<string, string> = {
  'Punto de acuerdo': 'Resolution',
  'Reforma constitucional': 'Constitutional reform',
  Ley: 'Law',
  Reforma: 'Amendment',
  'Iniciativa de ley': 'Bill',
  Iniciativa: 'Bill',
};
const MATERIA_EN: Record<string, string> = {
  'Deepfakes y violencia digital': 'Deepfakes & digital violence',
  'Justicia y proceso': 'Courts & due process',
  'Datos y ciberseguridad': 'Data & cybersecurity',
  'Propiedad intelectual': 'Intellectual property',
  'Educación': 'Education',
  Salud: 'Health',
  Trabajo: 'Labor',
  Neuroderechos: 'Neurorights',
  'Reforma constitucional': 'Constitutional reform',
  'Regulación general': 'General regulation',
  Otros: 'Other',
};
const CAMARA_GRUPO_EN: Record<string, string> = {
  Diputados: 'Chamber of Deputies',
  Senado: 'Senate',
  'Congresos locales': 'State congresses',
  Otro: 'Other',
  'Poder Judicial': 'Judiciary',
  Instituciones: 'Institutions',
};
const ESTATUS_EN: Record<string, string> = {
  Aprobada: 'Approved',
  Archivada: 'Archived',
  'Desechada por término': 'Discarded (term expired)',
  'En comisiones': 'In committee',
  'Sin turno confirmado': 'Referral not confirmed',
  'En discusión': 'Under debate',
  'En elaboración': 'Drafting',
  'En proceso': 'In progress',
  Presentada: 'Introduced',
  Prometido: 'Promised',
  Operando: 'Operating',
  'En desarrollo': 'In development',
  Incumplido: 'Unfulfilled',
  Concluido: 'Completed',
  Presentado: 'Introduced',
  Publicada: 'Published',
  Recibida: 'Received',
  Rechazada: 'Rejected',
  Turnada: 'Referred',
};

function zonaParaFecha(fecha: string) {
  // API dates normalized to UTC midnight are stored calendar days, not event times.
  return /^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.000)?Z)?$/.test(fecha) ? 'UTC' : ZONA_FECHAS;
}

function fechaLegibleEn(fecha?: string): string {
  if (!fecha) return '';
  try { return new Date(fecha).toLocaleDateString('en-US', { timeZone: zonaParaFecha(fecha), day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; }
}

/** Igual que toItem(), reutilizando la clasificación por regex, pero con labels en inglés. */
export function toItemEn(f: FichaHemeroteca): ItemHemeroteca {
  const base = toItem(f);
  const temasEn = (f.tematicas ?? []).map(tematicaEn);
  return {
    ...base,
    materia: MATERIA_EN[base.materia] ?? base.materia,
    camaraGrupo: CAMARA_GRUPO_EN[base.camaraGrupo] ?? base.camaraGrupo,
    organoLabel: ORGANO_EN[base.organoLabel] ?? base.organoLabel,
    tipoLabel: TIPO_EN[base.tipoLabel] ?? base.tipoLabel,
    vigenciaLabel: VIGENCIA_EN[base.vigenciaLabel] ?? base.vigenciaLabel,
    estatusFuenteLabel: base.estatusFuenteLabel ? (ESTATUS_EN[base.estatusFuenteLabel] ?? base.estatusFuenteLabel) : base.estatusFuenteLabel,
    fechaLegible: fechaLegibleEn(f.fecha),
    tags: temasEn.slice(0, 3), tagsExtra: Math.max(0, temasEn.length - 3),
  };
}

export function statsDe(fichas: FichaHemeroteca[]) {
  let diputados = 0, senado = 0, locales = 0;
  for (const f of fichas) {
    const g = camaraGrupo(f.camara);
    if (g === 'Diputados') diputados++;
    else if (g === 'Senado') senado++;
    else locales++;
  }
  return { total: fichas.length, diputados, senado, locales };
}
