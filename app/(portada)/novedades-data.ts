export interface RegistroPortada {
  id: string;
  titulo?: string;
  nombre?: string;
  fecha?: string;
  fechaAnuncio?: string;
  createdAt?: string;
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
  fuente?: string;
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

export function selectEntries(activity: Actividad[], catalogs: Record<Entrada['clase'], RegistroPortada[]>): Entrada[] {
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
      const recorded = validDate(recent?.fecha) ? recent.fecha : registro.createdAt;
      const fecha = updated && validDate(recorded) ? recorded : validDate(eventDate) ? eventDate : recorded;
      if (!validDate(fecha)) return;
      const sources = Array.isArray(registro.fuentes) ? registro.fuentes : [];
      const fuente = publicUrl(registro.urlGaceta)
        || sources.map(source => publicUrl(source?.url)).find(Boolean);
      if (!fuente) return;
      byRecord.set(`${clase}/${registro.id}`, { registro, clase, fecha, actualizacion: updated, fuente, registroNuevo: validDate(recorded) ? recorded : undefined });
    });
  });
  return [...byRecord.values()].sort((a, b) => dateOf(b.registroNuevo || b.fecha) - dateOf(a.registroNuevo || a.fecha));
}
