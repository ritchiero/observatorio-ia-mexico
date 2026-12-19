export const seguimientoKeys = ['realizado', 'abierto', 'retrasado', 'plazo', 'sin_novedades', 'abandonado', 'sin_clasificar'] as const;
export const ambitoKeys = ['federal', 'local', 'nacional', 'mixto', 'sin_clasificar'] as const;
export type SeguimientoFlujo = typeof seguimientoKeys[number];
export type AmbitoFlujo = typeof ambitoKeys[number];

export interface AnuncioFlujoInput {
  id: string;
  dependencia?: string | null;
  status?: string | null;
  fechaAnuncio?: string | null;
  fechaPrometida?: string | null;
  proyectoId?: string | null;
  rolProyecto?: string | null;
  fuenteOriginal?: string | null;
  actualizaciones?: Array<{ fecha?: string | null; fuente?: string | null; tipo?: string | null }>;
}

// Only group records that explicitly share a project ID or whose public
// source records establish the same program. Different milestones stay in the list.
const grupos = [
  ['formacion-atdt', 'ADyLAhTng95KSjFPUzfO', '1Qq5rwasocMv2F0MLgQ5', '28O08kXmWTHpvJRXEjpb', 'atdt-centro-ia-2da-convocatoria-2026-05-26', 'tD3DmvOXpDy8AYql74zf'],
  ['consejo-ia-unam', 'EWG6WoeBa1kWsDQThHqU', 'B9KKqkc47A5vxKTkx84Q'],
  ['proyectos-ciudadanos', 'NCTyktjwd049wmfMpVCZ', 'MX7HbOsL0jpHtYotz7js'],
  ['derechos-doblaje', 'dof-lft-lfda-ia-artistas-2026-05-14', '10xPPv4q8gGDbDQM3rJi', 'yBOOKhll7NCW2oCvZjde'],
] as const;
const groupById = new Map<string, { key: string; rank: number }>(grupos.flatMap(([key, ...ids]) => ids.map((id, rank) => [id, { key, rank }] as const)));

// The original announcement + current evidence in each public record
// support the delayed milestone. A late date alone never enters this set.
const retrasoDocumentado = new Set([
  'zf8eBld3saGhqP1VbSXR', // Coatlicue start of construction, documented postponements.
  'zSmTpbbyDUtKxc3bhT3a', // CloudHQ opening date passed while construction continued.
]);

const sinAvancePublico = new Set([
  'YYSNrvK2yx1cAgkJZaLb', // Local legislative proposal: Nov 28 review found no further progress.
]);

const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const diaMs = 86_400_000;
export const DIAS_SIN_NOVEDAD = 180;
const fecha = (v?: string | null) => {
  const t = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? t : null;
};

export function ambitoAnuncio(a: AnuncioFlujoInput): AmbitoFlujo {
  const s = norm(a.dependencia ?? '');
  const local = /\b(?:gobierno (?:del estado|estatal|municipal|de (?:la ciudad de mexico|cdmx|quintana roo|jalisco|nuevo leon|yucatan|queretaro|guanajuato|oaxaca|puebla|hidalgo|sonora|chihuahua|coahuila|sinaloa|michoacan|veracruz|estado de mexico|aguascalientes|baja california|campeche|chiapas|colima|durango|guerrero|morelos|nayarit|san luis potosi|tabasco|tamaulipas|tlaxcala|zacatecas))|gobiernos estatales|municipio de|ayuntamiento|alcaldia|congreso (?:del estado|de (?:la ciudad de mexico|cdmx|jalisco|nuevo leon|puebla|oaxaca|yucatan|queretaro|guanajuato|hidalgo|chihuahua|sonora|coahuila|michoacan|veracruz|sinaloa|estado de mexico))|poder judicial del estado|tribunal superior de justicia|buap|u[pa]t|upy|sectei|adip|agencia de innovacion digital publica|servicios educativos del estado|buen gobierno de tamaulipas|tecnologia e innovacion de puebla|cluster de electrodomesticos de nuevo leon)\b/.test(s);
  const federal = /\b(?:gobierno federal|gobierno de mexico|presidencia|senado|camara de diputados|congreso de la union|secihti|conahcyt|atdt|anam|sat|ine|inegi|inai|cndh|banxico|banco de mexico|profeco|impi|indautor|imss|issste|tecnm|ipn|uam|cicese|infotec|conocer|shcp|sict|sep|sabg|pemex|cfe|scjn|suprema corte|cjf|consejo de la judicatura|poder judicial de la federacion|tepjf|tfja|fgr|fiscalia general|agencia nacional de aduanas|agencia de transformacion digital y telecomunicaciones|consejo nacional de normalizacion|secretaria de (?:economia|salud|relaciones exteriores|educacion publica|cultura|turismo|infraestructura|hacienda|ciencia|gobernacion|seguridad|bienestar|trabajo|energia|agricultura|medio ambiente|defensa|marina|funcion publica|anticorrupcion|buen gobierno)|economia \+ cce)\b/.test(s);
  if (local && federal) return 'mixto';
  if (local) return 'local';
  // Autonomous university of national scope, not a federal executive agency.
  if (/\bunam\b/.test(s) && !federal) return 'nacional';
  return federal ? 'federal' : 'sin_clasificar';
}

export type EscalaPresentacion = 'anio' | 'trimestre';
export function periodoPresentacion(date: string | null, scale: EscalaPresentacion) {
  if (!date) return 'sin-fecha';
  const year = date.slice(0, 4);
  return scale === 'anio' ? year : `${year}-${Math.ceil(Number(date.slice(5, 7)) / 3)}`;
}

function fechaPresentacion(value?: string | null): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value)) return null;
  const day = value.slice(0, 10);
  const time = Date.parse(day);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day ? day : null;
}

type Unidad = { id: string; ids: string[]; seguimiento: SeguimientoFlujo; ambito: AmbitoFlujo; presentacion: string | null };
export function seguimientoAnuncio(a: AnuncioFlujoInput, now: number): SeguimientoFlujo {
  const status = norm(a.status ?? '');
  if (status === 'abandonado') return 'abandonado';
  if (status === 'operando' || status === 'concluido') return 'realizado';
  if (status === 'retrasado' || (status === 'incumplido' && retrasoDocumentado.has(a.id))) return 'retrasado';
  if (status === 'incumplido' && sinAvancePublico.has(a.id)) return 'sin_novedades';
  if (status === 'incumplido') return 'plazo';
  if (status !== 'prometido' && status !== 'en_desarrollo') return 'sin_clasificar';
  const due = fecha(a.fechaPrometida);
  // A date without a precise public time is treated as a full calendar day.
  if (due !== null && Math.floor(due / diaMs) < Math.floor(now / diaMs)) return 'plazo';
  if (due !== null) return 'abierto';
  const announced = fecha(a.fechaAnuncio);
  if (announced === null || announced > now) return 'sin_clasificar';
  const source = (a.fuenteOriginal ?? '').replace(/\/$/, '');
  const updates = Array.isArray(a.actualizaciones) ? a.actualizaciones : [];
  const later = updates.reduce((latest, row) => {
    const t = fecha(row?.fecha);
    const url = (row?.fuente ?? '').replace(/\/$/, '');
    // A review of the initial link or an editorial correction is not a new development.
    if (!/^https?:\/\//i.test(url) || url === source || row?.tipo === 'notaCorreccion' || t === null || t > now) return latest;
    return Math.max(latest, t);
  }, announced);
  return now - later >= DIAS_SIN_NOVEDAD * diaMs ? 'sin_novedades' : 'abierto';
}

export function unidadesAnuncio(anuncios: readonly AnuncioFlujoInput[], now: number, agrupados: boolean): Unidad[] {
  const groups = new Map<string, AnuncioFlujoInput[]>();
  for (const item of anuncios) {
    const captured = groupById.get(item.id);
    const key = agrupados && (item.proyectoId || captured) ? `group:${item.proyectoId || captured?.key}` : `id:${item.id}`;
    const found = groups.get(key);
    if (found) found.push(item);
    else groups.set(key, [item]);
  }
  return [...groups].map(([id, entries]) => {
    const base = entries.find(a => a.rolProyecto === 'canonico')
      ?? entries.find(a => groupById.get(a.id)?.rank === 0)
      ?? entries.find(a => a.rolProyecto !== 'compromiso')
      ?? entries[0];
    const estados = entries.map(a => seguimientoAnuncio(a, now));
    const original = seguimientoAnuncio(base, now);
    const conocimiento = new Set(entries.map(ambitoAnuncio).filter(x => x !== 'sin_clasificar'));
    const presentacion = entries.reduce<string | null>((first, item) => {
      const date = fechaPresentacion(item.fechaAnuncio);
      return date && (!first || date < first) ? date : first;
    }, null);
    return {
      presentacion,
      id, ids: entries.map(a => a.id),
      seguimiento: original === 'abierto' && estados.includes('retrasado') ? 'retrasado' : original,
      ambito: conocimiento.size > 1 ? 'mixto' : [...conocimiento][0] ?? 'sin_clasificar',
    };
  });
}
