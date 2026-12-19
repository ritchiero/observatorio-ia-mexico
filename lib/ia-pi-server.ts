// Carga server-side de registros reales para /ia-pi y /en/ia-pi.
// Usa Firestore + overlays editoriales en producción y cae al API público
// si no hay credenciales de Firebase Admin en el entorno local.

import { getAdminDb } from '@/lib/firebase-admin';
import { hasFirebaseAdminCredentials } from '@/lib/public-read-fallback';
import { indexarAnuncios, indexarIniciativas } from '@/data/indice-editorial-16-dic';
import { agregarCasosEditoriales } from '@/data/casos-ia-editoriales';
import { criteriosDelCaso, type CasoIA } from '@/types/casos-ia';
import { esAnuncioPI, esCasoPI, esIniciativaPI } from '@/lib/ia-pi-dossier';
import { ordenamientoAfectado, type IniciativaMetaInput } from '@/lib/legislacion-meta';

const BASE = 'https://www.observatorio-ia-mexico.com';

export interface DossierCasoItem {
  id: string;
  folio?: string;
  nombre: string;
  tribunalActual: string;
  expedienteActual: string;
  estado: string;
  materia: string;
  resumen: string;
  fechaReferencia?: string;
  criterios: ReturnType<typeof criteriosDelCaso>;
}

export interface DossierIniciativaItem {
  id: string;
  folio?: string;
  titulo: string;
  proponente: string;
  partido: string;
  camara: string;
  legislatura: string;
  status: string;
  fecha: string;
  descripcion: string;
  ordenamientoEs: string;
  ordenamientoEn: string;
}

export interface DossierAnuncioItem {
  id: string;
  folio?: string;
  titulo: string;
  dependencia: string;
  responsable: string;
  status: string;
  fechaAnuncio: string;
  descripcion: string;
}

export interface DossierPiData {
  casos: DossierCasoItem[];
  totalCriterios: number;
  iniciativas: DossierIniciativaItem[];
  anuncios: DossierAnuncioItem[];
  generatedAt: string;
}

function isoDate(v: unknown): string {
  if (!v) return '';
  if (typeof v === 'string') return v.slice(0, 10);
  if (typeof (v as { toDate?: () => Date }).toDate === 'function') {
    return (v as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  if (typeof v === 'object' && typeof (v as { _seconds?: unknown })._seconds === 'number') {
    return new Date(((v as { _seconds: number })._seconds) * 1000).toISOString().slice(0, 10);
  }
  return '';
}

function arrFromPayload(j: unknown, ...keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(j)) return j as Record<string, unknown>[];
  for (const k of keys) {
    const v = (j as Record<string, unknown>)?.[k];
    if (Array.isArray(v)) return v as Record<string, unknown>[];
  }
  return [];
}

export async function cargarDossierPI(): Promise<DossierPiData> {
  let rawCasos: Record<string, unknown>[] = [];
  let rawIniciativas: Record<string, unknown>[] = [];
  let rawAnuncios: Record<string, unknown>[] = [];

  try {
    if (hasFirebaseAdminCredentials()) {
      const db = getAdminDb();
      const [cSnap, iSnap, aSnap] = await Promise.all([
        db.collection('casos_ia').get(),
        db.collection('iniciativas').get(),
        db.collection('anuncios').get(),
      ]);

      const casosDb = cSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }))
        .filter((d) => (d as { oculto?: boolean }).oculto !== true);
      rawCasos = agregarCasosEditoriales(casosDb as unknown as CasoIA[]) as unknown as Record<string, unknown>[];

      rawIniciativas = indexarIniciativas(
        iSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }))
      );

      rawAnuncios = indexarAnuncios(
        aSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }))
      );
    } else {
      const [cRes, iRes, aRes] = await Promise.all([
        fetch(`${BASE}/api/casos-ia`, { next: { revalidate: 600 } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${BASE}/api/iniciativas`, { next: { revalidate: 600 } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${BASE}/api/anuncios?limit=500`, { next: { revalidate: 600 } }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      rawCasos = arrFromPayload(cRes, 'casos', 'data');
      rawIniciativas = arrFromPayload(iRes, 'iniciativas', 'data');
      rawAnuncios = arrFromPayload(aRes, 'anuncios', 'data');
    }
  } catch (err) {
    console.error('[cargarDossierPI] Error al cargar colecciones:', err);
  }

  const casos: DossierCasoItem[] = rawCasos
    .filter((c) => esCasoPI(c as unknown as CasoIA))
    .map((c) => {
      const caso = c as unknown as CasoIA;
      return {
        id: String(c.id ?? ''),
        folio: typeof c.folio === 'string' ? c.folio : undefined,
        nombre: String(c.nombre ?? ''),
        tribunalActual: String(c.tribunalActual ?? ''),
        expedienteActual: String(c.expedienteActual ?? ''),
        estado: String(c.estado ?? 'en_proceso'),
        materia: String(c.materia ?? ''),
        resumen: String(c.resumen ?? ''),
        fechaReferencia:
          isoDate(c.fechaReferencia) ||
          isoDate(c.fechaActualizacion) ||
          isoDate(c.fechaCreacion) ||
          undefined,
        criterios: criteriosDelCaso(caso),
      };
    })
    .sort((a, b) => {
      // Prioriza casos con criterios y más recientes
      if (b.criterios.length !== a.criterios.length) return b.criterios.length - a.criterios.length;
      return (b.fechaReferencia || '').localeCompare(a.fechaReferencia || '');
    });

  const totalCriterios = casos.reduce((acc, c) => acc + c.criterios.length, 0);

  const iniciativas: DossierIniciativaItem[] = rawIniciativas
    .filter((i) => esIniciativaPI(i as unknown as IniciativaMetaInput))
    .map((i) => {
      const ord = ordenamientoAfectado(i as unknown as IniciativaMetaInput);
      return {
        id: String(i.id ?? ''),
        folio: typeof i.folio === 'string' ? i.folio : undefined,
        titulo: String(i.titulo ?? ''),
        proponente: String(i.proponente ?? ''),
        partido: String(i.partido ?? ''),
        camara: String(i.camara ?? ''),
        legislatura: String(i.legislatura ?? ''),
        status: String(i.status ?? i.estatus ?? 'en_comisiones'),
        fecha: isoDate(i.fecha),
        descripcion: String(i.resumen || i.descripcion || ''),
        ordenamientoEs: ord.labelEs,
        ordenamientoEn: ord.labelEn,
      };
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const anuncios: DossierAnuncioItem[] = rawAnuncios
    .filter((a) => esAnuncioPI(a as Record<string, string>))
    .map((a) => ({
      id: String(a.id ?? ''),
      folio: typeof a.folio === 'string' ? a.folio : undefined,
      titulo: String(a.titulo ?? ''),
      dependencia: String(a.dependencia ?? ''),
      responsable: String(a.responsable ?? ''),
      status: String(a.status ?? 'prometido'),
      fechaAnuncio: isoDate(a.fechaAnuncio),
      descripcion: String(a.descripcion ?? ''),
    }))
    .sort((a, b) => b.fechaAnuncio.localeCompare(a.fechaAnuncio));

  return {
    casos,
    totalCriterios,
    iniciativas,
    anuncios,
    generatedAt: new Date().toISOString(),
  };
}
