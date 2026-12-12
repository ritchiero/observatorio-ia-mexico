type Raw = Record<string, unknown>;

function fechaDia(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const day = value.trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    const date = new Date(day);
    if (Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === day) return day;
  }
  return '';
}

// La fecha del hecho y la incorporación al catálogo son cosas diferentes.
export function fechasCasoGrafo(c: Raw) {
  const eventos = Array.isArray(c.trayectoria) ? c.trayectoria.flatMap((raw: unknown) => {
    if (!raw || typeof raw !== 'object') return [];
    const e = raw as Raw;
    return [fechaDia(e.fechaIngreso), fechaDia(e.fechaResolucion)].filter(Boolean);
  }) : [];
  return {
    referencia: fechaDia(c.fechaReferencia, eventos.sort().at(-1), c.fechaCreacion, c.fechaActualizacion),
    registro: fechaDia(c.fechaRegistroEditorial, c.fechaCreacion),
    movimiento: fechaDia(eventos.sort().at(-1), c.fechaReferencia, c.fechaActualizacion, c.fechaCreacion),
    novedad: fechaDia(c.fechaActualizacion, c.fechaRegistroEditorial, c.fechaCreacion),
  };
}

export type ConteoMapa = { anuncio: number; iniciativa: number; caso: number };
export function contarRegistrosVisibles(nodes: readonly { id: string | number; type: string }[], ids: ReadonlySet<string> | null): ConteoMapa {
  const count: ConteoMapa = { anuncio: 0, iniciativa: 0, caso: 0 };
  if (!ids) return count;
  for (const n of nodes) {
    const id = String(n.id);
    if (id.startsWith('lab:') || !ids.has(id)) continue;
    if (n.type === 'anuncio' || n.type === 'iniciativa' || n.type === 'caso') count[n.type]++;
  }
  return count;
}

export type CajaEtiqueta = { left: number; right: number; top: number; bottom: number };
export function chocaEtiqueta(a: CajaEtiqueta, b: CajaEtiqueta) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
