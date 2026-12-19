import Link from 'next/link';
import { getAdminDb } from '@/lib/firebase-admin';
import { enteDeLabel } from '@/lib/entes';
import { esUrlOficial, nivelConfianza, urlsDeRegistro } from '@/lib/nivelConfianza';
import { indexarAnuncios, indexarIniciativas, anuncioReclasificado } from '@/data/indice-editorial-16-dic';
import { agregarCasosEditoriales, aliasCaso241 } from '@/data/casos-ia-editoriales';
import { criteriosDelCaso, type CasoIA } from '@/types/casos-ia';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type Doc = Record<string, unknown>;

const ENTE_EN: Record<string, string> = {
  legislativo: 'Legislative',
  ejecutivo: 'Executive',
  judicial: 'Judicial',
  privado: 'Private sector',
  academia: 'Academia',
};

function srcUrl(d: Doc): string {
  const direct = [d.fuenteOriginal, d.urlGaceta, d.urlPDF, d.urlPDFBackup].find(
    (u) => typeof u === 'string' && /^https?:\/\//.test(u as string),
  );
  if (direct) return direct as string;
  for (const arr of [d.fuentes, d.documentos]) {
    if (Array.isArray(arr)) {
      const u = (arr as { url?: string }[])
        .map((f) => f?.url)
        .find((url) => typeof url === 'string' && /^https?:\/\//.test(url));
      if (u) return u;
    }
  }
  return urlsDeRegistro(d)[0] || '';
}

function host(u: string): string {
  try {
    return new URL(u).host.replace(/^www\./, '');
  } catch {
    return u.slice(0, 36);
  }
}

function tier(d: Doc): 'oficial' | 'prensa' | 'sin' {
  const n = nivelConfianza(d);
  if (n === 'oficial') return 'oficial';
  if (n === 'documentada') return 'prensa';
  return 'sin';
}

function poder(d: Doc): string {
  const ente = enteDeLabel(`${d.dependencia ?? ''} ${d.responsable ?? ''}`);
  return ente ? ENTE_EN[ente] || 'Other' : 'Other';
}

function enf(t: string): string {
  const x = (t || '').toLowerCase();
  return x.startsWith('reforma') ? 'amendment' : x.includes('ley') ? 'comprehensive' : 'other';
}

function ts(v: unknown): string {
  if (v && typeof (v as { toDate?: () => Date }).toDate === 'function') {
    return (v as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  if (v && typeof v === 'object' && typeof (v as { _seconds?: unknown })._seconds === 'number') {
    return new Date(((v as { _seconds: number })._seconds) * 1000).toISOString().slice(0, 10);
  }
  return String(v ?? '').slice(0, 10);
}

const fColor: Record<string, string> = { oficial: 'text-emerald-700', prensa: 'text-blue-700', sin: 'text-red-600' };

function Fuente({ d }: { d: Doc }) {
  const t = tier(d);
  const u = srcUrl(d);
  if (t === 'sin' || !u) return <span className="text-red-600 text-[11px]">no source</span>;
  const esOf = esUrlOficial(u) || t === 'oficial';
  return (
    <a
      href={u}
      target="_blank"
      rel="noopener noreferrer"
      className={`${fColor[esOf ? 'oficial' : 'prensa']} text-[11px] underline decoration-dotted whitespace-nowrap`}
      title={u}
    >
      {esOf ? '🟢' : '🔵'} {host(u)} ↗
    </a>
  );
}

function Titulo({ t, href, oculto, motivo }: { t: string; href?: string; oculto: boolean; motivo: string }) {
  return (
    <div>
      {!oculto && href ? (
        <Link href={href} className="text-gray-900 hover:text-cyan-800 hover:underline">
          {t}
        </Link>
      ) : (
        <span className="text-gray-900">{t}</span>
      )}
      {oculto && motivo && <div className="text-[11px] italic text-amber-700 mt-1">🔒 {motivo}</div>}
    </div>
  );
}

function Tabla({
  titulo,
  eyebrow,
  cols,
  filas,
}: {
  titulo: string;
  eyebrow: string;
  cols: string[];
  filas: { oculto: boolean; cells: React.ReactNode[] }[];
}) {
  const vis = filas.filter((f) => !f.oculto).length;
  return (
    <section className="mb-10">
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-700 font-semibold">{eyebrow}</div>
      <h2 className="font-serif text-2xl text-gray-900 mt-1 mb-3">
        {titulo}{' '}
        <span className="text-sm font-sans text-gray-400">
          · {vis} visible + {filas.length - vis} hidden = {filas.length}
        </span>
      </h2>
      <div className="overflow-auto border border-gray-200 rounded-xl bg-white">
        <table className="w-full text-[12.5px] border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b-2 border-gray-200">
              {cols.map((c) => (
                <th
                  key={c}
                  className="text-left px-3 py-2 font-sans-tech text-[11px] uppercase tracking-wide text-gray-500 whitespace-nowrap"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr
                key={i}
                className={`border-b border-gray-100 ${f.oculto ? 'bg-amber-50/40' : i % 2 ? 'bg-gray-50/40' : ''}`}
              >
                {f.cells.map((cell, j) => (
                  <td key={j} className="px-3 py-2 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const Folio = ({ v, oc }: { v: unknown; oc: boolean }) => (
  <span className="font-mono text-[11px] text-cyan-700 whitespace-nowrap">
    {String(v ?? '—')}
    {oc && <span className="text-amber-600"> 🔒</span>}
  </span>
);

export default async function AuditoriaEn() {
  const db = getAdminDb();
  const [aS, iS, cS] = await Promise.all([
    db.collection('anuncios').get(),
    db.collection('iniciativas').get(),
    db.collection('casos_ia').get(),
  ]);

  const sortFn = (a: Doc, b: Doc) =>
    Number(!!a.oculto) - Number(!!b.oculto) || String(a.folio ?? '').localeCompare(String(b.folio ?? ''));

  const rawAnuncios = aS.docs.map((d) => ({ id: d.id, ...d.data() }) as Doc);
  const anunciosVisibles = indexarAnuncios(rawAnuncios.filter((d) => !d.oculto));
  const anunciosOcultos = rawAnuncios
    .filter((d) => d.oculto || d.id === anuncioReclasificado)
    .map((d) =>
      d.id === anuncioReclasificado && !d.oculto
        ? { ...d, oculto: true, motivoOculto: 'Reclassified to Legislation (/en/legislacion/sil-senado-5233098).' }
        : d,
    );
  const anuncios = [...anunciosVisibles, ...anunciosOcultos].sort(sortFn);

  const rawInis = iS.docs.map((d) => ({ id: d.id, ...d.data() }) as Doc);
  const inisVisibles = indexarIniciativas(rawInis.filter((d) => !d.oculto));
  const inisOcultas = rawInis.filter((d) => d.oculto);
  const inis = [...inisVisibles, ...inisOcultas].sort(sortFn);

  const rawCasos = cS.docs.map((d) => ({ id: d.id, ...d.data() }) as Doc);
  const casosVisibles = agregarCasosEditoriales(
    rawCasos.filter((d) => !d.oculto) as unknown as CasoIA[],
  ) as unknown as Doc[];
  const casosOcultos = rawCasos
    .filter((d) => d.oculto || aliasCaso241.includes(String(d.id)))
    .map((d) =>
      aliasCaso241.includes(String(d.id)) && !d.oculto
        ? { ...d, oculto: true, motivoOculto: 'Consolidated into canonical AD 241/2025 record (/en/casos-ia/ad-241-2025-ia-accesibilidad).' }
        : d,
    );
  const casos = [...casosVisibles, ...casosOcultos].sort(sortFn);

  const hoy = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8">
      <div className="max-w-[1280px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-700 font-semibold">
              Observatorio IA México · Audit & traceability
            </div>
            <h1 className="font-serif text-3xl text-gray-900 mt-1">Complete inventory for review</h1>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-sans-tech">
            <Link href="/en/grafo/tabla" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:border-cyan-400">
              Public table →
            </Link>
            <Link href="/en/metodologia" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:border-cyan-400">
              Methodology →
            </Link>
            <Link href="/en/informe-2026" className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700 hover:border-cyan-400">
              2026 Report →
            </Link>
          </div>
        </div>
        <p className="text-gray-500 text-sm mt-2 max-w-3xl">
          Server-rendered with the same editorial layers as the public catalogs. Includes{' '}
          <b>hidden or reclassified</b> records (🔒, amber background, with a <b>readable reason</b>) and a{' '}
          hostname-verified <b>source URL</b>. Live data as of {hoy}: {anunciosVisibles.length} visible announcements ·{' '}
          {inisVisibles.length} visible bills · {casosVisibles.length} visible cases.
        </p>

        {/* Status glossary */}
        <div className="mt-5 border border-gray-200 rounded-xl bg-white p-4 text-[12.5px]">
          <div className="font-mono text-[11px] uppercase tracking-wide text-gray-500 mb-2">Status glossary</div>
          <div className="grid md:grid-cols-3 gap-x-6 gap-y-2 text-gray-700">
            <div>
              <b>Announcements (Executive):</b> <span className="text-gray-500">prometido</span> = announced ·{' '}
              <span className="text-gray-500">en_desarrollo</span> = verifiable active work ·{' '}
              <span className="text-gray-500">operando</span> = live in public operation ·{' '}
              <span className="text-gray-500">concluido</span> = bounded commitment/event completed ·{' '}
              <span className="text-gray-500">incumplido</span> = deadline passed, unmet ·{' '}
              <span className="text-gray-500">abandonado</span> = cancelled.
            </div>
            <div>
              <b>Legislation:</b> <span className="text-gray-500">presentada/sin_turno_confirmado/turnada/en_comisiones</span>{' '}
              = in progress · <span className="text-gray-500">dictaminada</span> = committee report ·{' '}
              <span className="text-gray-500">aprobada</span> = passed floor vote ·{' '}
              <span className="text-gray-500">publicada</span> = law in force (DOF) ·{' '}
              <span className="text-gray-500">desechada_termino/archivada/rechazada</span> = did not advance.
            </div>
            <div>
              <b>Judicial cases:</b> <span className="text-gray-500">resuelto</span> = final ruling or precedent ·{' '}
              <span className="text-gray-500">en_proceso</span> = ongoing amparo, appeal, or investigation.
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Tabla
            titulo="Announcements"
            eyebrow="01 · Tracker / Projects"
            cols={['File No.', 'Title / reason if hidden', 'Status', 'Sector', 'Agency', 'Date', 'Source (URL)']}
            filas={anuncios.map((d) => ({
              oculto: !!d.oculto,
              cells: [
                <Folio key="f" v={d.folio} oc={!!d.oculto} />,
                <Titulo
                  key="t"
                  t={String(d.titulo ?? '')}
                  href={d.id ? `/en/anuncio/${d.id}` : undefined}
                  oculto={!!d.oculto}
                  motivo={String(d.motivoOculto ?? '')}
                />,
                <span key="s" className="whitespace-nowrap">{String(d.status ?? '')}</span>,
                <span key="p" className="whitespace-nowrap">{poder(d)}</span>,
                <span key="d" className="text-gray-600">{String(d.dependencia ?? d.responsable ?? '')}</span>,
                <span key="fe" className="font-mono text-[11px] text-gray-500 whitespace-nowrap">{ts(d.fechaAnuncio)}</span>,
                <Fuente key="fu" d={d} />,
              ],
            }))}
          />

          <Tabla
            titulo="Legislation"
            eyebrow="02 · Bills"
            cols={['File No.', 'Title / reason if hidden', 'Status', 'Focus', 'Chamber', 'Date', 'Source (URL)']}
            filas={inis.map((d) => ({
              oculto: !!d.oculto,
              cells: [
                <Folio key="f" v={d.folio} oc={!!d.oculto} />,
                <Titulo
                  key="t"
                  t={String(d.titulo ?? '')}
                  href={d.id ? `/en/legislacion/${d.id}` : undefined}
                  oculto={!!d.oculto}
                  motivo={String(d.motivoOculto ?? '')}
                />,
                <span key="s" className="whitespace-nowrap">{String(d.estatus ?? d.status ?? '')}</span>,
                <span key="e" className="whitespace-nowrap">{enf(String(d.tipo ?? ''))}</span>,
                <span key="c" className="text-gray-600 whitespace-nowrap">{String(d.camara ?? '')}</span>,
                <span key="fe" className="font-mono text-[11px] text-gray-500 whitespace-nowrap">{ts(d.fecha)}</span>,
                <Fuente key="fu" d={d} />,
              ],
            }))}
          />

          <Tabla
            titulo="Judicial cases"
            eyebrow="03 · Precedents"
            cols={['File No.', 'Name / reason if hidden', 'Status', 'Subject matter', 'Court', 'Criterion', 'Source (URL)']}
            filas={casos.map((d) => ({
              oculto: !!d.oculto,
              cells: [
                <Folio key="f" v={d.folio} oc={!!d.oculto} />,
                <Titulo
                  key="t"
                  t={String(d.nombre ?? '')}
                  href={d.id ? `/en/casos-ia/${d.id}` : undefined}
                  oculto={!!d.oculto}
                  motivo={String(d.motivoOculto ?? '')}
                />,
                <span key="s" className="whitespace-nowrap">{String(d.estado ?? '')}</span>,
                <span key="m" className="whitespace-nowrap">{String(d.materia ?? '')}</span>,
                <span key="tr" className="text-gray-600">{String(d.tribunalActual ?? '')}</span>,
                <span key="cr" className="whitespace-nowrap">
                  {criteriosDelCaso(d as unknown as CasoIA).length > 0 ? 'Yes' : 'No'}
                </span>,
                <Fuente key="fu" d={d} />,
              ],
            }))}
          />
        </div>
        <p className="text-gray-400 text-xs mt-6 font-mono">
          Live data from Firestore + editorial layers · file numbers as stable reference · 🟢 official hostname · 🔵 press/documented.
        </p>
      </div>
    </div>
  );
}
