import type { MetadataRoute } from 'next';
import { fabricaProjects, fabricaPath } from '@/data/fabrica-ia';
import { aliasCaso241, caso241 } from '@/data/casos-ia-editoriales';
import { anuncioReclasificado, iniciativaDiciembre } from '@/data/indice-editorial-16-dic';

const BASE = 'https://www.observatorio-ia-mexico.com';

// Regenera el sitemap cada hora (ISR) — así corre en runtime donde sí hay
// credenciales y datos, y captura nuevas fichas sin redeploy.
export const revalidate = 3600;

async function fetchIds(path: string, key: string): Promise<string[]> {
  try {
    const r = await fetch(`${BASE}${path}`, { next: { revalidate } });
    if (!r.ok) return [];
    const d = await r.json();
    const arr: Array<{ id?: string }> = d[key] || d.data || [];
    return arr.map((x) => x.id).filter((id): id is string => Boolean(id));
  } catch {
    return [];
  }
}

// Fichas de hemeroteca (iniciativas con artículo publicado), con su fecha real.
async function fetchHemeroteca(): Promise<Array<{ slug: string; fecha?: string; estatus?: string }>> {
  try {
    const r = await fetch(`${BASE}/api/iniciativas`, { next: { revalidate } });
    if (!r.ok) return [];
    const d = await r.json();
    const arr: Array<{ articuloSlug?: string; articuloMD?: string; fecha?: string; estatus?: string; status?: string }> = d.data || [];
    return arr
      .filter((x) => x.articuloMD && x.articuloSlug)
      .map((x) => ({ slug: x.articuloSlug as string, fecha: x.fecha, estatus: x.estatus ?? x.status }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [datosAnuncios, datosIniciativas, datosCasos, hemeroteca] = await Promise.all([
    fetchIds('/api/anuncios', 'anuncios'),
    fetchIds('/api/iniciativas', 'data'),
    fetchIds('/api/casos-ia', 'casos'),
    fetchHemeroteca(),
  ]);

  // Keep editorial canonical URLs discoverable during the catalog cache rollover.
  const anuncios = datosAnuncios.filter(id => id !== anuncioReclasificado);
  const iniciativas = [...new Set([...datosIniciativas, iniciativaDiciembre.id])];
  const casos = [...new Set([...datosCasos.filter(id => !aliasCaso241.includes(id)), caso241])];

  const now = new Date();
  const fechaDe = (iso?: string) => {
    const d = iso ? new Date(iso) : now;
    return Number.isNaN(d.getTime()) ? now : d;
  };

  const estaticas: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${BASE}/legislacion`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/casos-ia`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/hemeroteca`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE}/informe-2026`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/proceso-legislativo`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/ia-pi`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/grafo`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${BASE}/grafo/tabla`, lastModified: now, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/recap`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/historial`, lastModified: now, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/metodologia`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/auditoria`, lastModified: now, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/mapa-vivo`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${BASE}/privacidad`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    // Edición en inglés (backfill IA + andamiaje /en) — espejo completo
    { url: `${BASE}/en`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/en/legislacion`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE}/en/casos-ia`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE}/en/hemeroteca`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${BASE}/en/informe-2026`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/en/proceso-legislativo`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/en/ia-pi`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${BASE}/en/grafo`, lastModified: now, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/grafo/tabla`, lastModified: now, changeFrequency: 'daily', priority: 0.5 },
    { url: `${BASE}/en/recap`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${BASE}/en/historial`, lastModified: now, changeFrequency: 'daily', priority: 0.5 },
    { url: `${BASE}/en/metodologia`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/en/auditoria`, lastModified: now, changeFrequency: 'daily', priority: 0.5 },
    { url: `${BASE}/en/mapa-vivo`, lastModified: now, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${BASE}/en/privacidad`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const fichas: MetadataRoute.Sitemap = [
    ...anuncios.map((id) => ({ url: `${BASE}/anuncio/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...anuncios.map((id) => ({ url: `${BASE}/en/anuncio/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...iniciativas.map((id) => ({ url: `${BASE}/legislacion/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...iniciativas.map((id) => ({ url: `${BASE}/en/legislacion/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.5 })),
    ...casos.map((id) => ({ url: `${BASE}/casos-ia/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...casos.map((id) => ({ url: `${BASE}/en/casos-ia/${id}`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.5 })),
    // Fichas de hemeroteca: contenido server-rendered → alta prioridad de indexación.
    // lastModified real (no `now`) para no mentirle a Google sobre la frescura.
    ...hemeroteca.map((f) => ({
      url: `${BASE}/hemeroteca/${f.slug}`,
      lastModified: fechaDe(f.fecha),
      changeFrequency: (f.estatus === 'turnada' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: 0.7,
    })),
    ...hemeroteca.map((f) => ({
      url: `${BASE}/en/hemeroteca/${f.slug}`,
      lastModified: fechaDe(f.fecha),
      changeFrequency: (f.estatus === 'turnada' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: 0.6,
    })),
  ];

  const fabrica: MetadataRoute.Sitemap = (['es', 'en'] as const).flatMap(lang => [
    { url: BASE + fabricaPath(lang), lastModified: fabricaProjects.map(p => p.reviewedAt).sort().at(-1), changeFrequency: 'weekly' as const, priority: 0.7 },
    ...fabricaProjects.map(p => ({ url: BASE + fabricaPath(lang, p.slug), lastModified: p.reviewedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
  ]);
  return [...estaticas, ...fichas, ...fabrica];
}
