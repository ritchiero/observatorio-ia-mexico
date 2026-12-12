export type NodoBusqueda = {
  id: string; label: string; type: string;
  estado?: string; nuevo?: boolean; desc?: string; communityLabel?: string; anio?: number | null;
  href?: string; status?: string; fecha?: string; fuente?: string; fuenteUrl?: string; fuenteTitulo?: string;
};

export type VecinosBusqueda = ReadonlyMap<string, ReadonlySet<string>>;

export const esFichaGrafo = (n: NodoBusqueda) => ['anuncio', 'iniciativa', 'caso'].includes(n.type);
export const normalizarBusquedaGrafo = (x: string) =>
  x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function buscarMapa(
  nodos: NodoBusqueda[], vecinos: VecinosBusqueda, texto: string, visible: (n: NodoBusqueda) => boolean,
) {
  const q = normalizarBusquedaGrafo(texto);
  if (q.length < 2) return { resultados: [], directos: [], ocultos: 0 };
  const puntajes = new Map<string, number>();
  const temas = new Set<string>();
  for (const n of nodos) {
    const titulo = normalizarBusquedaGrafo(n.label);
    const registro = esFichaGrafo(n);
    const frase = ` ${titulo} `.includes(` ${q} `);
    let puntos = titulo === q ? (registro ? 110 : 100) : frase ? 85 : titulo.includes(q) ? 70 : 0;
    if (!registro && frase) temas.add(n.id);
    if (!puntos && normalizarBusquedaGrafo(n.desc ?? '').includes(q)) puntos = 30;
    if (puntos) puntajes.set(n.id, puntos);
  }

  const relacionados = new Set<string>();
  for (const id of temas) {
    for (const vecino of vecinos.get(id) ?? []) relacionados.add(vecino);
  }

  const ordenados = nodos.map(n => ({
    n, directo: puntajes.get(n.id) ?? 0,
    puntos: Math.max(puntajes.get(n.id) ?? 0, esFichaGrafo(n) && relacionados.has(n.id) ? 60 : 0),
  })).filter(r => r.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || Number(esFichaGrafo(b.n)) - Number(esFichaGrafo(a.n))
      || (b.n.fecha ?? '').localeCompare(a.n.fecha ?? '') || a.n.label.localeCompare(b.n.label, 'es') || a.n.id.localeCompare(b.n.id));
  const vistos = ordenados.filter(({ n }) => visible(n));

  return {
    resultados: vistos.slice(0, 12).map(({ n }) => n),
    directos: vistos.filter(r => r.directo >= 70).slice(0, 8).map(({ n }) => n.id),
    ocultos: ordenados.length - vistos.length,
  };
}

export function hrefFichaGrafo(href: string | undefined, locale: 'es' | 'en') {
  return href && locale === 'en' && href.startsWith('/') && !href.startsWith('/en/') ? `/en${href}` : href;
}

export function urlFuenteGrafo(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
