import { NextRequest, NextResponse } from 'next/server';
import { BASE_URL, escaparXml } from '@/lib/export-utils';

export const dynamic = 'force-dynamic';

interface RssItem {
  title: string;
  link: string;
  guid: string;
  description: string;
  category: string;
  pubDate: Date;
}

const VALID_COLLECTIONS = new Set(['anuncios', 'iniciativas', 'casos', 'recaps']);

function parseDate(v: unknown): Date {
  if (typeof v === 'string' && v.trim()) {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d;
  }
  if (v && typeof v === 'object' && typeof (v as { _seconds?: unknown })._seconds === 'number') {
    return new Date(((v as { _seconds: number })._seconds) * 1000);
  }
  return new Date(0);
}

function arrFrom(j: unknown, ...keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(j)) return j as Record<string, unknown>[];
  for (const k of keys) {
    const v = (j as Record<string, unknown>)?.[k];
    if (Array.isArray(v)) return v as Record<string, unknown>[];
  }
  return [];
}

function clip(s: unknown, max = 380): string {
  const clean = String(s ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export async function GET(request: NextRequest) {
  const rawCol = (request.nextUrl.searchParams.get('coleccion') ?? '').toLowerCase().trim();
  const coleccion = VALID_COLLECTIONS.has(rawCol) ? rawCol : 'todas';
  const origin = request.nextUrl.origin || BASE_URL;

  const need = (c: string) => coleccion === 'todas' || coleccion === c;

  const [anunciosRes, iniciativasRes, casosRes, recapsRes] = await Promise.all([
    need('anuncios')
      ? fetch(`${origin}/api/anuncios?limit=150`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null),
    need('iniciativas')
      ? fetch(`${origin}/api/iniciativas`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null),
    need('casos')
      ? fetch(`${origin}/api/casos-ia`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null),
    need('recaps')
      ? fetch(`${origin}/api/recap`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null),
  ]);

  const items: RssItem[] = [];

  for (const a of arrFrom(anunciosRes, 'data', 'anuncios')) {
    const id = String(a.id ?? '');
    if (!id) continue;
    const link = `${BASE_URL}/anuncio/${id}`;
    const dep = String(a.dependencia ?? '');
    const st = String(a.status ?? '');
    items.push({
      title: `[Anuncio] ${String(a.titulo ?? id)}`,
      link,
      guid: link,
      description: clip([dep && `Dependencia: ${dep}.`, st && `Estatus: ${st}.`, a.descripcion].filter(Boolean).join(' ')),
      category: 'Anuncios públicos',
      pubDate: parseDate(a.updatedAt || a.fechaAnuncio || a.createdAt),
    });
  }

  for (const i of arrFrom(iniciativasRes, 'data', 'iniciativas')) {
    const id = String(i.id ?? '');
    if (!id) continue;
    const link = `${BASE_URL}/legislacion/${id}`;
    const prop = String(i.proponente ?? '');
    const st = String(i.status ?? i.estatus ?? '');
    items.push({
      title: `[Legislación] ${String(i.titulo ?? id)}`,
      link,
      guid: link,
      description: clip([prop && `Proponente: ${prop}.`, st && `Estatus: ${st}.`, i.resumen || i.descripcion].filter(Boolean).join(' ')),
      category: 'Legislación IA',
      pubDate: parseDate(i.fecha || i.updatedAt || i.createdAt),
    });
  }

  for (const c of arrFrom(casosRes, 'casos', 'data')) {
    const id = String(c.id ?? '');
    if (!id) continue;
    const link = `${BASE_URL}/casos-ia/${id}`;
    const trib = String(c.tribunalActual ?? '');
    items.push({
      title: `[Caso judicial] ${String(c.nombre ?? id)}`,
      link,
      guid: link,
      description: clip([trib && `Órgano: ${trib}.`, c.resumen || c.elementoIA].filter(Boolean).join(' ')),
      category: 'Casos judiciales IA',
      pubDate: parseDate(c.fechaReferencia || c.fechaActualizacion || c.fechaCreacion),
    });
  }

  for (const r of arrFrom(recapsRes, 'recaps', 'data')) {
    const id = String(r.id ?? '');
    const anio = Number(r.anio);
    const mes = Number(r.mes);
    const edicion = Number.isFinite(anio) && Number.isFinite(mes)
      ? `${anio}-${String(mes).padStart(2, '0')}`
      : id;
    if (!edicion) continue;
    const link = `${BASE_URL}/recap?edicion=${encodeURIComponent(edicion)}`;
    const fallbackDate = Number.isFinite(anio) && Number.isFinite(mes)
      ? new Date(Date.UTC(anio, mes - 1, 28, 12, 0, 0))
      : new Date();
    const parsed = parseDate(r.createdAt);
    items.push({
      title: `[Recap mensual] ${String(r.titulo ?? `Recap ${edicion}`)}`,
      link,
      guid: link,
      description: clip(r.subtitulo || r.resumenEjecutivo || ''),
      category: 'Recaps mensuales',
      pubDate: parsed.getTime() > 0 ? parsed : fallbackDate,
    });
  }

  items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  const top = items.slice(0, 50);

  const selfUrl = coleccion === 'todas'
    ? `${BASE_URL}/rss.xml`
    : `${BASE_URL}/rss.xml?coleccion=${coleccion}`;

  const feedTitle = coleccion === 'todas'
    ? 'Observatorio IA México — Novedades'
    : `Observatorio IA México — ${coleccion}`;

  const lastBuild = (top[0]?.pubDate.getTime() ? top[0].pubDate : new Date()).toUTCString();

  const itemsXml = top
    .map(
      (item) => `    <item>
      <title>${escaparXml(item.title)}</title>
      <link>${escaparXml(item.link)}</link>
      <guid isPermaLink="true">${escaparXml(item.guid)}</guid>
      <pubDate>${item.pubDate.toUTCString()}</pubDate>
      <category>${escaparXml(item.category)}</category>
      <description>${escaparXml(item.description)}</description>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escaparXml(feedTitle)}</title>
    <link>${BASE_URL}</link>
    <description>Seguimiento verificable de anuncios públicos, legislación, casos judiciales y recaps sobre inteligencia artificial en el Estado mexicano (CC-BY 4.0).</description>
    <language>es-mx</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escaparXml(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
    },
  });
}
