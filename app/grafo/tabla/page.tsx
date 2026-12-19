import { metadatosFechaEditorial } from '@/data/casos-ia-editoriales';
import { fechasCasoGrafo } from '@/lib/grafo-presentacion';
import type { Metadata } from 'next';
import Link from 'next/link';
import { enteDeLabel, ENTE_NOMBRE } from '@/lib/entes';
import GrafoTablaClient, { type RegistroTabla } from '@/components/GrafoTablaClient';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Mapa en tabla — vista accesible',
  description:
    'Todos los registros del mapa del Observatorio IA México en una tabla accesible y filtrable: anuncios, iniciativas y casos, con estado, fecha y enlace.',
  alternates: {
    canonical: 'https://www.observatorio-ia-mexico.com/grafo/tabla',
    languages: {
      es: 'https://www.observatorio-ia-mexico.com/grafo/tabla',
      en: 'https://www.observatorio-ia-mexico.com/en/grafo/tabla',
    },
  },
};

const BASE = 'https://www.observatorio-ia-mexico.com';

const s = (v: unknown) => String(v ?? '').trim();
const f10 = (v: unknown) => s(v).slice(0, 10);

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
      return {
        tipo: `Anuncio (${ENTE_NOMBRE[ente]})`,
        titulo: s(a.titulo),
        estado: s(a.status).replace(/_/g, ' '),
        fecha: f10(a.fechaAnuncio),
        href: `/anuncio/${s(a.id)}`,
      };
    }),
    ...arr(iR, 'data', 'iniciativas').map((i): RegistroTabla => ({
      tipo: 'Iniciativa (Legislativo)',
      titulo: s(i.titulo),
      estado: s(i.status ?? i.estatus).replace(/_/g, ' '),
      fecha: f10(i.fecha),
      href: `/legislacion/${s(i.id)}`,
    })),
    ...arr(cR, 'casos', 'data').map((c): RegistroTabla => {
      const fechas = fechasCasoGrafo({ ...metadatosFechaEditorial(c.id), ...c });
      return {
        tipo: 'Caso (Judicial)',
        titulo: s(c.nombre ?? c.titulo),
        estado: s(c.estado).replace(/_/g, ' '),
        fecha: fechas.referencia,
        registro: fechas.registro,
        href: `/casos-ia/${s(c.id)}`,
      };
    }),
  ];
  return regs.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export default async function GrafoTablaPage() {
  const registros = await getRegistros();
  const conteo = registros.reduce<Record<string, number>>((acc, r) => {
    acc[r.tipo] = (acc[r.tipo] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500 mb-4">
        <Link href="/grafo" className="hover:text-cyan-700 underline">← Volver al mapa interactivo</Link>
        <Link href="/auditoria" className="hover:text-cyan-700 underline">Auditoría de datos y fuentes →</Link>
      </nav>
      <h1 className="font-serif text-3xl text-gray-900 mb-2">El mapa, en tabla</h1>
      <p className="text-gray-600 mb-2 max-w-3xl">
        El catálogo completo de registros del observatorio en una tabla accesible y filtrable: se renderiza en servidor, se navega con teclado y se puede citar o descargar en datos abiertos (CC-BY 4.0).
      </p>
      <p className="text-xs text-gray-500 mb-6 flex flex-wrap gap-x-2 gap-y-1">
        <span>{Object.entries(conteo).map(([t, n]) => `${n} ${t.toLowerCase()}`).join(' · ')}</span>
        <span>·</span>
        <a href="/api/export?coleccion=anuncios" className="underline hover:text-cyan-700">Anuncios CSV</a>
        <a href="/api/export?coleccion=anuncios&formato=json" className="underline hover:text-cyan-700">JSON</a>
        <span>·</span>
        <a href="/api/export?coleccion=iniciativas" className="underline hover:text-cyan-700">Iniciativas CSV</a>
        <a href="/api/export?coleccion=iniciativas&formato=json" className="underline hover:text-cyan-700">JSON</a>
        <span>·</span>
        <a href="/api/export?coleccion=casos" className="underline hover:text-cyan-700">Casos CSV</a>
        <a href="/api/export?coleccion=casos&formato=json" className="underline hover:text-cyan-700">JSON</a>
      </p>
      <GrafoTablaClient registros={registros} locale="es" />
    </main>
  );
}
