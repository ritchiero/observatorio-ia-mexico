import type { NotaEditorial } from './novedades-editoriales';

export interface RegistroPortada {
  id: string;
  titulo?: string;
  nombre?: string;
  fecha?: string;
  fechaAnuncio?: string;
  createdAt?: string;
  fechaCreacion?: string;
  status?: string;
  estatus?: string;
  estado?: string;
  camara?: string;
  dependencia?: string;
  urlGaceta?: string;
  fuentes?: Array<{ url?: string; tipo?: string }>;
}

export type Actividad = {
  id: string;
  fecha?: string;
  tipo?: string;
  descripcion?: string;
  iniciativaId?: string;
  anuncioId?: string;
  casoId?: string;
};
export type Entrada = {
  registro: RegistroPortada;
  clase: 'legislacion' | 'anuncio' | 'casos-ia';
  fecha: string;
  registroNuevo?: string;
  actualizacion: boolean;
  fechaDeRegistro: boolean;
  fuente?: string;
  notaEditorial?: NotaEditorial;
};

export const validDate = (s?: string): s is string => typeof s === 'string' && !!s && Number.isFinite(Date.parse(s));
export const dateOf = (s: string) => Date.parse(s);
function publicUrl(s?: string) {
  if (typeof s !== 'string' || !s) return undefined;
  try {
    const url = new URL(s);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

export function selectEntries(activity: Actividad[], catalogs: Record<Entrada['clase'], RegistroPortada[]>, notes: readonly NotaEditorial[] = []): Entrada[] {
  const byRecord = new Map<string, Entrada>();
  const publish = /^(?:nueva_iniciativa|nuevo_anuncio|nuevo_caso|actualizacion|cambio_status)$/;
  Object.entries(catalogs).forEach(([key, records]) => {
    const clase = key as Entrada['clase'];
    if (!Array.isArray(records)) return;
    records.forEach(registro => {
      if (!registro || typeof registro.id !== 'string' || !registro.id ||
        !(typeof registro.titulo === 'string' && registro.titulo.trim()) &&
        !(typeof registro.nombre === 'string' && registro.nombre.trim())) return;
      const recent = activity.find(a => publish.test(a.tipo || '') && (clase === 'legislacion' ? a.iniciativaId : clase === 'anuncio' ? a.anuncioId : a.casoId) === registro.id && validDate(a.fecha));
      const updated = recent?.tipo === 'actualizacion' || recent?.tipo === 'cambio_status';
      const eventDate = validDate(registro.fecha) ? registro.fecha : registro.fechaAnuncio;
      const created = validDate(registro.createdAt) ? registro.createdAt :
        clase === 'casos-ia' ? registro.fechaCreacion : undefined;
      const recorded = validDate(recent?.fecha) ? recent.fecha : created;
      const fechaDeRegistro = Boolean(updated) || !validDate(eventDate);
      const fecha = fechaDeRegistro ? recorded : eventDate;
      if (!validDate(fecha)) return;
      const sources = Array.isArray(registro.fuentes) ? registro.fuentes : [];
      const fuente = publicUrl(registro.urlGaceta)
        || sources.map(source => publicUrl(source?.url)).find(Boolean);
      if (!fuente) return;
      byRecord.set(`${clase}/${registro.id}`, { registro, clase, fecha, actualizacion: updated, fechaDeRegistro, fuente, registroNuevo: validDate(recorded) ? recorded : undefined });
    });
  });
  const officialEntries = [...byRecord.values()];
  const revisadas = new Set<Entrada>();
  const supplemental = notes.flatMap((note): Entrada[] => {
    const source = publicUrl(note.fuente);
    if (!source || !validDate(note.fecha)) return [];
    const identifiers = new Set([note.id, source, ...(note.equivalentes ?? [])]);
    const coincidencias = officialEntries.filter(entry => entry.clase === note.clase &&
      [entry.registro.id, entry.fuente, entry.registro.urlGaceta, ...(Array.isArray(entry.registro.fuentes) ? entry.registro.fuentes.map(f => f?.url) : [])]
        .some(value => Boolean(value && identifiers.has(value))));
    if (coincidencias.length && !note.prioridadEditorial) return [];
    for (const entrada of coincidencias) revisadas.add(entrada);
    return [{
      clase: note.clase, fecha: note.fecha, fuente: source, registro: { id: note.id, titulo: note.es.titulo },
      actualizacion: false, fechaDeRegistro: false, notaEditorial: note,
    }];
  });
  return [...officialEntries.filter(entry => !revisadas.has(entry)), ...supplemental].sort((a, b) => dateOf(b.registroNuevo || b.fecha) - dateOf(a.registroNuevo || a.fecha));
}

export function consolidatedRunState(review?: Actividad): 'partial' | 'completed' | 'failed' | null {
  if (!review) return null;
  if (/^Corrida consolidada con fallos\b/i.test(review.descripcion ?? '')) return 'failed';
  if (review.tipo === 'agente_parcial') return 'partial';
  if (review.tipo === 'agente_ejecutado') return 'completed';
  return 'failed';
}
