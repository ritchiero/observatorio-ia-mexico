// Lectura server-side para layouts SEO/JSON-LD sin caché HTTP obsoleta entre despliegues.
// En producción lee directamente de Firestore (igual que las rutas /api/*) y aplica
// siempre las capas editoriales vigentes; en entornos sin credenciales Admin usa el
// origen público con `cache: 'no-store'` y reaplica las capas editoriales del build actual.

import { cache } from 'react';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { hasFirebaseAdminCredentials } from '@/lib/public-read-fallback';
import { sanitizePublicRecord } from '@/lib/public-record-sanitizer';
import {
  aliasCaso241,
  caso241,
  casosEditoriales,
  enriquecerCasoEditorial,
} from '@/data/casos-ia-editoriales';
import { iniciativaDiciembre } from '@/data/indice-editorial-16-dic';
import { BASE_URL, enriquecerIniciativaSeo } from '@/lib/seo-jsonld';
import type { CasoIA } from '@/types/casos-ia';

function convertTimestampValue(value: unknown): unknown {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (Array.isArray(value)) {
    return value.map(convertTimestampValue);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = convertTimestampValue(v);
    }
    return out;
  }
  return value;
}

function publicOrigin(): string {
  return (process.env.OBSERVATORIO_PUBLIC_DATA_URL?.trim() || BASE_URL).replace(/\/$/, '');
}

export const obtenerCasoSeo = cache(async (id: string): Promise<CasoIA | null> => {
  if (!id) return null;

  const editorial = casosEditoriales.find(
    (c) => c.id === (aliasCaso241.includes(id) ? caso241 : id),
  );
  if (editorial) return enriquecerCasoEditorial(editorial);

  if (hasFirebaseAdminCredentials()) {
    try {
      const db = getAdminDb();
      const doc = await db.collection('casos_ia').doc(id).get();
      if (!doc.exists) return null;
      const data = (doc.data() ?? {}) as Record<string, unknown>;
      if (data.oculto) return null;
      const converted = convertTimestampValue(data) as Record<string, unknown>;
      const caso = enriquecerCasoEditorial({ id: doc.id, ...converted } as CasoIA);
      return caso.nombre ? caso : null;
    } catch {
      return null;
    }
  }

  try {
    const r = await fetch(`${publicOrigin()}/api/casos-ia/${encodeURIComponent(id)}`, {
      cache: 'no-store',
    });
    if (!r.ok) return null;
    const { caso } = (await r.json()) as { caso?: CasoIA };
    return caso?.nombre ? enriquecerCasoEditorial(caso) : null;
  } catch {
    return null;
  }
});

export const obtenerIniciativaSeo = cache(
  async (id: string): Promise<Record<string, unknown> | null> => {
    if (!id) return null;

    if (id === iniciativaDiciembre.id && !hasFirebaseAdminCredentials()) {
      return enriquecerIniciativaSeo({ ...iniciativaDiciembre }, id);
    }

    if (hasFirebaseAdminCredentials()) {
      try {
        const db = getAdminDb();
        const doc = await db.collection('iniciativas').doc(id).get();
        if (!doc.exists) {
          return id === iniciativaDiciembre.id
            ? enriquecerIniciativaSeo({ ...iniciativaDiciembre }, id)
            : null;
        }
        const data = (doc.data() ?? {}) as Record<string, unknown>;
        if (data.oculto === true) return null;
        const publicData = sanitizePublicRecord(data);
        const converted = convertTimestampValue(publicData) as Record<string, unknown>;
        return enriquecerIniciativaSeo({ id: doc.id, ...converted }, id);
      } catch {
        return null;
      }
    }

    try {
      const r = await fetch(`${publicOrigin()}/api/iniciativas/${encodeURIComponent(id)}`, {
        cache: 'no-store',
      });
      if (!r.ok) {
        return id === iniciativaDiciembre.id
          ? enriquecerIniciativaSeo({ ...iniciativaDiciembre }, id)
          : null;
      }
      const { iniciativa } = (await r.json()) as { iniciativa?: Record<string, unknown> };
      return iniciativa ? enriquecerIniciativaSeo(iniciativa, id) : null;
    } catch {
      return null;
    }
  },
);
