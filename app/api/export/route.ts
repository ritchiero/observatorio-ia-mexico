import { NextRequest, NextResponse } from 'next/server';
import {
  BASE_URL,
  CAMPOS_ANUNCIOS,
  CAMPOS_CASOS,
  CAMPOS_INICIATIVAS,
  OPEN_DATA_LICENSE,
  OPEN_DATA_LICENSE_URL,
  normalizarFilaAnuncio,
  normalizarFilaCaso,
  normalizarFilaIniciativa,
  sanitizarCeldaCsv,
} from '@/lib/export-utils';

export const dynamic = 'force-dynamic';

// GET /api/export?coleccion=anuncios|iniciativas|casos&formato=csv|json
// Datos abiertos bajo licencia CC-BY 4.0 (OIA-013).
type Spec = {
  api: string;
  keys: string[];
  campos: readonly string[];
  transform: (row: Record<string, unknown>) => Record<string, unknown>;
};

const COLECCIONES: Record<string, Spec> = {
  anuncios: {
    api: '/api/anuncios?limit=500',
    keys: ['data', 'anuncios'],
    campos: CAMPOS_ANUNCIOS,
    transform: normalizarFilaAnuncio,
  },
  iniciativas: {
    api: '/api/iniciativas',
    keys: ['data', 'iniciativas'],
    campos: CAMPOS_INICIATIVAS,
    transform: normalizarFilaIniciativa,
  },
  casos: {
    api: '/api/casos-ia',
    keys: ['casos', 'data'],
    campos: CAMPOS_CASOS,
    transform: normalizarFilaCaso,
  },
};

export async function GET(request: NextRequest) {
  const nombre = request.nextUrl.searchParams.get('coleccion') ?? '';
  const formato = (request.nextUrl.searchParams.get('formato') ?? 'csv').toLowerCase();
  const spec = COLECCIONES[nombre];

  if (!spec) {
    return NextResponse.json(
      { error: 'coleccion inválida', validas: Object.keys(COLECCIONES) },
      { status: 400 },
    );
  }

  if (formato !== 'csv' && formato !== 'json') {
    return NextResponse.json(
      { error: 'formato inválido', validos: ['csv', 'json'] },
      { status: 400 },
    );
  }

  try {
    const r = await fetch(`${request.nextUrl.origin}${spec.api}`, { cache: 'no-store' });
    if (!r.ok) {
      return NextResponse.json(
        {
          error: `No se pudo consultar la colección ${nombre} (upstream HTTP ${r.status})`,
          coleccion: nombre,
        },
        { status: 502 },
      );
    }

    const j = (await r.json()) as Record<string, unknown>;
    let arr: Record<string, unknown>[] = [];
    for (const k of spec.keys) {
      if (Array.isArray(j[k])) {
        arr = j[k] as Record<string, unknown>[];
        break;
      }
    }
    if (!arr.length && Array.isArray(j)) arr = j as unknown as Record<string, unknown>[];

    const normalized = arr.map((row) => spec.transform(row));
    const hoy = new Date().toISOString().slice(0, 10);

    if (formato === 'json') {
      const payload = {
        license: OPEN_DATA_LICENSE,
        licenseUrl: OPEN_DATA_LICENSE_URL,
        source: 'Observatorio IA México',
        sourceUrl: BASE_URL,
        collection: nombre,
        generatedAt: new Date().toISOString(),
        count: normalized.length,
        fields: [...spec.campos],
        data: normalized,
      };
      return NextResponse.json(payload, {
        headers: {
          'Content-Disposition': `inline; filename="observatorio-ia-mexico-${nombre}-${hoy}.json"`,
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
          'X-License': OPEN_DATA_LICENSE,
        },
      });
    }

    const filas = [
      spec.campos.join(','),
      ...normalized.map((row) => spec.campos.map((c) => sanitizarCeldaCsv(row[c])).join(',')),
    ];
    // BOM UTF-8 para abrir acentos correctamente en Excel
    const csv = '\uFEFF' + filas.join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="observatorio-ia-mexico-${nombre}-${hoy}.csv"`,
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-License': OPEN_DATA_LICENSE,
      },
    });
  } catch (e) {
    console.error('[export] error:', e);
    return NextResponse.json(
      { error: `No se pudo generar el archivo ${formato.toUpperCase()}` },
      { status: 502 },
    );
  }
}
