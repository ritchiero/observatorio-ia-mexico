import { metadatosFechaEditorial } from '@/data/casos-ia-editoriales';
import { fechasCasoGrafo } from '@/lib/grafo-presentacion';
import type { Metadata } from 'next';
import Link from 'next/link';
import { enteDeLabel } from '@/lib/entes';
import { ENTE_NOMBRE_EN } from '@/lib/i18n/labels-en';
import anunciosEn from '@/data/i18n/en/anuncios.json';
import iniciativasEn from '@/data/i18n/en/iniciativas.json';
import casosEn from '@/data/i18n/en/casos.json';
import GrafoTablaClient, { type RegistroTabla } from '@/components/GrafoTablaClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Map as a table — accessible view',
  description:
    'Every record on the Observatorio IA México map in an accessible, filterable table: announcements, bills and cases, with status, date and link.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/en/grafo/tabla',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/grafo/tabla',
      en: 'https://www.observatorio-ia-mexico.com/en/grafo/tabla',
    },
  },
};

const BASE = 'https://www.observatorio-ia-mexico.com';

const s = (v: unknown) => String(v ?? '').trim();
const f10 = (v: unknown) => s(v).slice(0, 10);
const anunciosT = anunciosEn as Record<string, { titulo?: string }>;
const iniciativasT = iniciativasEn as Record<string, { titulo?: string }>;
const casosT = casosEn as Record<string, { nombre?: string }>;

const ESTADO_EN: Record<string, string> = {
  operando: 'operating',
  'en desarrollo': 'in development',
  prometido: 'promised',
  incumplido: 'broken',
  concluido: 'concluded',
  abandonado: 'abandoned',
  turnada: 'referred',
  aprobada: 'approved',
  publicada: 'published',
  'en comisiones': 'in committee',
  'en discusion': 'under debate',
  presentada: 'introduced',
  resuelto: 'resolved',
  'en proceso': 'in progress',
};
const estadoEn = (raw: string) => ESTADO_EN[raw.toLowerCase()] ?? raw;

async function getRegistros(): Promise<RegistroTabla[]> {
  const arr = (j: unknown, ...keys: string[]): Record<string, unknown>[] => {
    if (Array.isArray(j)) return j as Record<string, unknown>[];
    for (const k of keys) {
      const v = (j as Record<string, unknown>)?.[k];
      if (Array.isArray(v)) return v as Record<string, unknown>[];
    }
    return [];
  };
  const [aR, iR, cR] = await Promise.all([
    fetch(`${BASE}/api/anuncios?limit=500`, { next: { revalidate: 300 } }).then((r) => r.json()).catch(() => null),
    fetch(`${BASE}/api/iniciativas`, { next: { revalidate: 300 } }).then((r) => r.json()).catch(() => null),
    fetch(`${BASE}/api/casos-ia`, { next: { revalidate: 300 } }).then((r) => r.json()).catch(() => null),
  ]);
  const regs: RegistroTabla[] = [
    ...arr(aR, 'data', 'anuncios').map((a): RegistroTabla => {
      const ente = enteDeLabel(s(a.dependencia) || s(a.responsable), 'ejecutivo') ?? 'ejecutivo';
      const id = s(a.id);
      return {
        tipo: `Announcement (${ENTE_NOMBRE_EN[ente]})`,
        titulo: anunciosT[id]?.titulo ?? s(a.titulo),
        estado: estadoEn(s(a.status).replace(/_/g, ' ')),
        fecha: f10(a.fechaAnuncio),
        href: `/en/anuncio/${id}`,
      };
    }),
    ...arr(iR, 'data', 'iniciativas').map((i): RegistroTabla => {
      const id = s(i.id);
      return {
        tipo: 'Bill (Legislative)',
        titulo: iniciativasT[id]?.titulo ?? s(i.titulo),
        estado: estadoEn(s(i.status ?? i.estatus).replace(/_/g, ' ')),
        fecha: f10(i.fecha),
        href: `/en/legislacion/${id}`,
      };
    }),
    ...arr(cR, 'casos', 'data').map((c): RegistroTabla => {
      const id = s(c.id);
      const fechas = fechasCasoGrafo({ ...metadatosFechaEditorial(c.id), ...c });
      return {
        tipo: 'Case (Judicial)',
        titulo: casosT[id]?.nombre ?? s(c.nombre ?? c.titulo),
        estado: estadoEn(s(c.estado).replace(/_/g, ' ')),
        fecha: fechas.referencia,
        registro: fechas.registro,
        href: `/en/casos-ia/${id}`,
      };
    }),
  ];
  return regs.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export default async function GrafoTablaPageEn() {
  const registros = await getRegistros();
  const conteo = registros.reduce<Record<string, number>>((acc, r) => {
    acc[r.tipo] = (acc[r.tipo] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500 mb-4">
        <Link href="/en/grafo" className="hover:text-cyan-700 underline">← Back to the interactive map</Link>
        <Link href="/en/auditoria" className="hover:text-cyan-700 underline">Data &amp; source audit →</Link>
      </nav>
      <h1 className="font-serif text-3xl text-gray-900 mb-2">The map, as a table</h1>
      <p className="text-gray-600 mb-2 max-w-3xl">
        The complete catalog of Observatory records in an accessible, filterable table: server-rendered, keyboard-navigable, and available as CC-BY 4.0 Open Data.
      </p>
      <p className="text-xs text-gray-500 mb-6 flex flex-wrap gap-x-2 gap-y-1">
        <span>{Object.entries(conteo).map(([t, n]) => `${n} ${t.toLowerCase()}`).join(' · ')}</span>
        <span>·</span>
        <a href="/api/export?coleccion=anuncios" className="underline hover:text-cyan-700">Announcements CSV</a>
        <a href="/api/export?coleccion=anuncios&formato=json" className="underline hover:text-cyan-700">JSON</a>
        <span>·</span>
        <a href="/api/export?coleccion=iniciativas" className="underline hover:text-cyan-700">Bills CSV</a>
        <a href="/api/export?coleccion=iniciativas&formato=json" className="underline hover:text-cyan-700">JSON</a>
        <span>·</span>
        <a href="/api/export?coleccion=casos" className="underline hover:text-cyan-700">Cases CSV</a>
        <a href="/api/export?coleccion=casos&formato=json" className="underline hover:text-cyan-700">JSON</a>
      </p>
      <GrafoTablaClient registros={registros} locale="en" />
    </main>
  );
}
