import Link from 'next/link';
import { ZONA_FECHAS } from '@/lib/utils';
import { ActividadLog } from '@/types';
import { traducirResumenGacetas } from '@/lib/gacetas/resumen-en';
import { STATUS_ANUNCIO_EN } from '@/lib/i18n/labels-en';
import { resolverEnlacesActividad, type CatalogoIdsPublicos } from '@/lib/historial-enlaces';
import {
  PlusCircleIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  CpuChipIcon,
  PencilSquareIcon,
  ClipboardDocumentListIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface ActividadFeedEnProps {
  actividad: ActividadLog[];
  idsPublicos?: CatalogoIdsPublicos | null;
}

const tipoIconos: Record<string, React.ComponentType<{ className?: string }>> = {
  nuevo_anuncio: PlusCircleIcon,
  cambio_status: ArrowPathIcon,
  actualizacion: DocumentTextIcon,
  agente_ejecutado: CpuChipIcon,
  anuncio_manual: PencilSquareIcon,
  agente_parcial: ExclamationTriangleIcon,
  agente_fallo: ExclamationTriangleIcon,
  nueva_iniciativa: PlusCircleIcon,
  nuevo_caso: PlusCircleIcon,
  correccion: ArrowPathIcon,
};

// OIA-012: monitoring-agent runs with NO changes don't deserve a card each —
// they collapse into one summary ("N checks, nothing new") and the feed is
// left for what actually changed. Covers monitoring, detection, legislation,
// judicial cases, and consolidated runs. NOTE: tests raw Spanish descripcion.
const esCorridaVacia = (item: ActividadLog) => {
  if (item.tipo !== 'agente_ejecutado') return false;
  const d = String(item.descripcion ?? '');
  if (/recap mensual/i.test(d)) return false;
  if (/retirada\(s\)/i.test(d)) return false;
  return (
    /\b0 actualizaci/i.test(d) ||
    /\b0 nuevo\(s\)\s+(anuncio|caso)/i.test(d) ||
    /\b0 nueva\(s\)\s+iniciativa/i.test(d) ||
    /^Corrida consolidada ejecutada exitosamente/i.test(d)
  );
};

// Un fallo NUNCA se colapsa: "sin novedad" y "no pude revisar" son cosas distintas
// y confundirlas fue lo que ocultó la caída del agente durante 20 corridas.
const esFallo = (item: ActividadLog) => item.tipo === 'agente_fallo';
const esParcial = (item: ActividadLog) => item.tipo === 'agente_parcial';

type FeedEntry =
  | { kind: 'item'; item: ActividadLog }
  | { kind: 'grupo'; id: string; n: number; desde: Date | null; hasta: Date | null };

function agrupar(actividad: ActividadLog[]): FeedEntry[] {
  const out: FeedEntry[] = [];
  let grupo: ActividadLog[] = [];
  const cierra = () => {
    if (!grupo.length) return;
    if (grupo.length === 1) {
      out.push({ kind: 'item', item: grupo[0] });
    } else {
      const fechas = grupo.map((g) => (g.fecha ? new Date(g.fecha as unknown as string) : null)).filter(Boolean) as Date[];
      out.push({
        kind: 'grupo',
        id: `grupo-${grupo[0].id}`,
        n: grupo.length,
        desde: fechas.length ? new Date(Math.min(...fechas.map((f) => f.getTime()))) : null,
        hasta: fechas.length ? new Date(Math.max(...fechas.map((f) => f.getTime()))) : null,
      });
    }
    grupo = [];
  };
  for (const item of actividad) {
    if (esCorridaVacia(item)) grupo.push(item);
    else { cierra(); out.push({ kind: 'item', item }); }
  }
  cierra();
  return out;
}

// ---------------------------------------------------------------------------
// Traducción de "descripcion": los ~200 registros de actividad son efímeros
// (los escriben los agentes de monitoreo directo a Firestore, en español) y no
// tienen overlay de traducción pre-generado — no vale la pena traducirlos uno
// por uno. En vez de eso, se reconocen aquí los patrones recurrentes que
// producen lib/agents.ts y las rutas de cron/admin ("Agente ejecutado. N
// actualización(es) detectada(s).", cambios de status, altas manuales, etc.)
// y se traducen con regex. Lo que no matchea (texto libre generado por el LLM,
// notas editoriales) se deja tal cual en español antes que inventar una
// traducción — mejor una frase en ES de más que una mentira en EN.
const MESES_EN: Record<string, string> = {
  enero: 'January',
  febrero: 'February',
  marzo: 'March',
  abril: 'April',
  mayo: 'May',
  junio: 'June',
  julio: 'July',
  agosto: 'August',
  septiembre: 'September',
  octubre: 'October',
  noviembre: 'November',
  diciembre: 'December',
};

const statusEn = (codigo: string): string => {
  const key = codigo.trim();
  return STATUS_ANUNCIO_EN[key] || key;
};

type ReglaDescripcion = { test: RegExp; build: (m: RegExpMatchArray) => string };

const REGLAS_DESCRIPCION: ReglaDescripcion[] = [
  {
    test: /^El agente de detecci[oó]n encontr[oó] (\d+) anuncio\(s\), pero complet[oó] la corrida con (\d+) error\(es\)\. El detalle qued[oó] en el registro interno\.?$/i,
    build: (m) => `The detection agent found ${m[1]} announcement(s), but completed the run with ${m[2]} error(s). Details were saved to the internal log.`,
  },
  {
    test: /^El agente de detecci[oó]n fall[oó] y no pudo completar la revisi[oó]n de fuentes\. El detalle qued[oó] en el registro interno\.?$/i,
    build: () => 'The detection agent failed and could not complete the source review. Details were saved to the internal log.',
  },
  {
    test: /^El agente de monitoreo fall[oó] antes de completar la revisi[oó]n de estatus\. El detalle qued[oó] en el registro interno\.?$/i,
    build: () => 'The monitoring agent failed before completing the status review. Details were saved to the internal log.',
  },
  {
    test: /^El agente de monitoreo fall[oó] en las (\d+) verificaciones del lote\. El detalle qued[oó] en el registro interno\.?$/i,
    build: (m) => `The monitoring agent failed all ${m[1]} checks in the batch. Details were saved to the internal log.`,
  },
  {
    test: /^El agente de monitoreo complet[oó] (\d+) de (\d+) verificaciones; (\d+) fallaron\. Detect[oó] (\d+) actualizaci[oó]n\(es\)\.?$/i,
    build: (m) => `The monitoring agent completed ${m[1]} of ${m[2]} checks; ${m[3]} failed. It detected ${m[4]} update(s).`,
  },
  {
    test: /^Agente de monitoreo ejecutado\. (\d+) expediente\(s\) revisado\(s\) y (\d+) actualizaci[oó]n\(es\) detectada\(s\)\.?$/i,
    build: (m) => `Monitoring agent run. ${m[1]} record(s) checked and ${m[2]} update(s) detected.`,
  },
  // "El agente de detección falló y no pudo revisar fuentes: <motivo>"
  {
    test: /^El agente de detecci[oó]n fall[oó] y no pudo revisar fuentes:\s*([\s\S]*)$/i,
    build: (m) => `The detection agent failed and could not check sources: ${m[1]}`,
  },
  // "El agente de monitoreo falló y no pudo revisar estatus: <motivo>"
  {
    test: /^El agente de monitoreo fall[oó] y no pudo revisar estatus:\s*([\s\S]*)$/i,
    build: (m) => `The monitoring agent failed and could not check statuses: ${m[1]}`,
  },
  // "Agente de monitoreo ejecutado. N actualización(es) detectada(s)."
  {
    test: /^Agente de monitoreo ejecutado\.\s*(\d+)\s*actualizaci[oó]n\(es\)\s*detectada\(s\)\.?\s*$/i,
    build: (m) => `Monitoring agent run. ${m[1]} update(s) detected.`,
  },
  // "Agente de detección ejecutado. N nuevo(s) anuncio(s) encontrado(s)."
  {
    test: /^Agente de detecci[oó]n ejecutado\.\s*(\d+)\s*nuevo\(s\)\s*anuncio\(s\)\s*encontrado\(s\)\.?\s*$/i,
    build: (m) => `Detection agent run. ${m[1]} new announcement(s) found.`,
  },
  // "Agente de casos judiciales ejecutado. N nuevo(s) caso(s) encontrado(s)."
  {
    test: /^Agente de casos judiciales ejecutado\.\s*(\d+)\s*nuevo\(s\)\s*caso\(s\)\s*encontrado\(s\)\.?\s*$/i,
    build: (m) => `Judicial cases agent run. ${m[1]} new case(s) found.`,
  },
  // "Agente de legislación ejecutado. N nueva(s) iniciativa(s) encontrada(s). <resumen del rastreo>"
  // Desde el 8-sep-2026 la descripción lleva pegado el resumen de qué gacetas se
  // leyeron; sin esta regla la bitácora en inglés lo mostraba entero en español.
  {
    test: /^Agente de legislaci[oó]n ejecutado\.\s*(\d+)\s*nueva\(s\)\s*iniciativa\(s\)\s*encontrada\(s\)\.\s*([\s\S]*)$/i,
    build: (m) => `Legislative agent run. ${m[1]} new initiative(s) found. ${traducirResumenGacetas(m[2])}`.trim(),
  },
  // "Ficha retirada tras releer la gaceta: ..."
  {
    test: /^Ficha retirada tras releer la gaceta: la inteligencia artificial s[oó]lo se menciona de paso\.\s*([\s\S]*)$/i,
    build: (m) => `Record withdrawn after re-reading the gazette: artificial intelligence is only mentioned in passing. ${m[1]}`.trim(),
  },
  // "Nueva iniciativa detectada en la Gaceta de Diputados|del Senado (fecha): título"
  {
    test: /^Nueva iniciativa detectada en la (Gaceta de Diputados|Gaceta del Senado) \((\d{4}-\d{2}-\d{2})\):\s*([\s\S]*)$/i,
    build: (m) => `New initiative detected in the ${/Diputados/i.test(m[1]) ? 'Chamber of Deputies Gazette' : 'Senate Gazette'} (${m[2]}): ${m[3]}`,
  },
  // 'Recap mensual de <mes> <año> generado: "<título>"'
  {
    test: /^Recap mensual de (\S+) (\d{4}) generado:\s*"([\s\S]*)"\s*$/i,
    build: (m) => `Monthly recap for ${MESES_EN[m[1].toLowerCase()] || m[1]} ${m[2]} generated: "${m[3]}"`,
  },
  // "Nuevo anuncio detectado (FOLIO): <título>"
  {
    test: /^Nuevo anuncio detectado \(([^)]+)\):\s*([\s\S]*)$/i,
    build: (m) => `New announcement detected (${m[1]}): ${m[2]}`,
  },
  // 'Status cambió de "X" a "Y": justificación'
  {
    test: /^Status cambi[oó] de "([^"]*)" a "([^"]*)":\s*([\s\S]*)$/i,
    build: (m) => `Status changed from "${statusEn(m[1])}" to "${statusEn(m[2])}": ${m[3]}`,
  },
  // 'Status cambió a "Y". justificación' (variante corta)
  {
    test: /^Status cambi[oó] a "([^"]*)"\.?\s*([\s\S]*)$/i,
    build: (m) => `Status changed to "${statusEn(m[1])}".${m[2] ? ` ${m[2]}` : ''}`,
  },
  // "Anuncio agregado manualmente: <título>"
  {
    test: /^Anuncio agregado manualmente:\s*([\s\S]*)$/i,
    build: (m) => `Announcement added manually: ${m[1]}`,
  },
  // "Anuncio actualizado/importado: <título>"
  {
    test: /^Anuncio (actualizado|importado):\s*([\s\S]*)$/i,
    build: (m) => `Announcement ${m[1] === 'actualizado' ? 'updated' : 'imported'}: ${m[2]}`,
  },
  // "Fuente actualizada: <título>"
  {
    test: /^Fuente actualizada:\s*([\s\S]*)$/i,
    build: (m) => `Source updated: ${m[1]}`,
  },
  // "Fuente eliminada: <url>"
  {
    test: /^Fuente eliminada:\s*([\s\S]*)$/i,
    build: (m) => `Source deleted: ${m[1]}`,
  },
  // "Nuevo evento agregado al timeline: <título>"
  {
    test: /^Nuevo evento agregado al timeline:\s*([\s\S]*)$/i,
    build: (m) => `New event added to the timeline: ${m[1]}`,
  },
  // "Evento actualizado: <título>"
  {
    test: /^Evento actualizado:\s*([\s\S]*)$/i,
    build: (m) => `Event updated: ${m[1]}`,
  },
  // "Evento eliminado: <título>"
  {
    test: /^Evento eliminado:\s*([\s\S]*)$/i,
    build: (m) => `Event deleted: ${m[1]}`,
  },
  // "Nuevo caso judicial detectado: <nombre>"
  {
    test: /^Nuevo caso judicial detectado:\s*([\s\S]*)$/i,
    build: (m) => `New judicial case detected: ${m[1]}`,
  },
  // "Nueva iniciativa legislativa detectada: <título>"
  {
    test: /^Nueva iniciativa legislativa detectada:\s*([\s\S]*)$/i,
    build: (m) => `New legislative initiative detected: ${m[1]}`,
  },
  // "Corrida consolidada ejecutada exitosamente. Agentes: ..."
  {
    test: /^Corrida consolidada ejecutada exitosamente\.\s*Agentes:\s*([\s\S]*)$/i,
    build: (m) => `Consolidated agent run completed successfully. Agents: ${m[1]}`,
  },
  {
    test: /^Corrida consolidada (con cobertura incompleta|con fallos)\.\s*Resultados:\s*([\s\S]*)$/i,
    build: (m) =>
      `Consolidated agent run ${/incompleta/i.test(m[1]) ? 'with partial coverage' : 'with failures'}. Results: ${m[2]}`,
  },
  // "Actualización detectada" (fallback corto y literal)
  {
    test: /^Actualizaci[oó]n detectada\.?\s*$/i,
    build: () => 'Update detected',
  },
];

function traducirDescripcion(descripcion: string): string {
  const texto = String(descripcion ?? '');
  for (const regla of REGLAS_DESCRIPCION) {
    const m = texto.match(regla.test);
    if (m) return regla.build(m);
  }
  return texto; // patrón no reconocido: se deja en español antes que inventar
}

function formatDateEn(date: Date | null): string {
  if (!date || isNaN(date.getTime())) return 'Not specified';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA_FECHAS,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export default function ActividadFeedEn({ actividad, idsPublicos }: ActividadFeedEnProps) {
  if (actividad.length === 0) {
    return (
      <div className="text-gray-500 text-center py-8 text-sm sm:text-base">
        No activity recorded yet.
      </div>
    );
  }

  const entradas = agrupar(actividad);
  const fmtCorto = (d: Date | null) =>
    d ? d.toLocaleDateString('en-US', { timeZone: ZONA_FECHAS, day: 'numeric', month: 'short' }) : '';

  return (
    <div className="space-y-2 sm:space-y-3">
      {entradas.map((entrada) => {
        if (entrada.kind === 'grupo') {
          return (
            <div
              key={entrada.id}
              className="bg-gray-50 rounded-lg border border-dashed border-gray-200 p-3 sm:p-4"
            >
              <div className="flex items-start gap-2 sm:gap-3">
                <CpuChipIcon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base text-gray-500">
                    {entrada.n} agent checks — nothing new
                    {entrada.desde && entrada.hasta
                      ? ` (${fmtCorto(entrada.desde)} – ${fmtCorto(entrada.hasta)})`
                      : ''}
                  </p>
                </div>
              </div>
            </div>
          );
        }
        const { item } = entrada;
        // OIA-010: a superseded or retracted entry is kept (an honest record)
        // but flagged visually so no one reads it as current information.
        const marca = (item as ActividadLog & { estadoEditorial?: string }).estadoEditorial;
        const notaEditorial = (item as ActividadLog & { notaEditorial?: string }).notaEditorial;
        const atenuada = marca === 'superado' || marca === 'retractado';
        const fallo = esFallo(item);
        const parcial = esParcial(item);
        const fecha = item.fecha ? new Date(item.fecha as unknown as string) : null;
        const Icon = tipoIconos[item.tipo] || ClipboardDocumentListIcon;

        return (
          <div
            key={item.id}
            className={`rounded-lg border p-3 sm:p-4 transition-all ${
              fallo || parcial
                ? 'bg-amber-50 border-amber-300'
                : atenuada
                ? 'bg-gray-50 border-dashed border-gray-200'
                : 'bg-white border-gray-200 hover:border-cyan-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <Icon className={`w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5 ${fallo || parcial ? 'text-amber-600' : atenuada ? 'text-gray-300' : 'text-cyan-600'}`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs sm:text-sm text-gray-500 mb-1 flex items-center gap-2 flex-wrap">
                  {formatDateEn(fecha)}
                  {fallo && (
                    <span className="inline-flex items-center rounded-full bg-amber-200 text-amber-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
                      Agent failure
                    </span>
                  )}
                  {parcial && (
                    <span className="inline-flex items-center rounded-full bg-amber-200 text-amber-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                      Partial review
                    </span>
                  )}
                  {marca === 'superado' && (
                    <span className="inline-flex items-center rounded-full bg-gray-200 text-gray-600 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
                      Superseded
                    </span>
                  )}
                  {marca === 'retractado' && (
                    <span className="inline-flex items-center rounded-full bg-red-100 text-red-700 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
                      Retracted
                    </span>
                  )}
                </div>
                <p className={`text-sm sm:text-base ${fallo || parcial ? 'text-amber-900' : atenuada ? 'text-gray-400' : 'text-gray-700'}`}>{traducirDescripcion(item.descripcion)}</p>
                {atenuada && notaEditorial && (
                  <p className="text-xs text-gray-500 mt-1 italic">{notaEditorial}</p>
                )}
                {(() => {
                  const enlaces = resolverEnlacesActividad(
                    {
                      ...item,
                      estadoEditorial: marca,
                    },
                    idsPublicos,
                    'en',
                  );
                  if (!enlaces.length) return null;
                  return (
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {enlaces.map((e, idx) =>
                        e.kind === 'link' ? (
                          <Link
                            key={`${e.href}-${idx}`}
                            href={e.href}
                            className="text-cyan-600 hover:text-cyan-700 text-xs sm:text-sm inline-block font-medium transition-colors"
                          >
                            {e.label}
                          </Link>
                        ) : (
                          <div key={`withdrawn-${idx}`} className="text-xs text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="inline-flex items-center rounded-full bg-gray-100 border border-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                              Withdrawn from catalog
                            </span>
                            <span>{e.motivo}</span>
                            <Link href={e.hrefAlterno} className="text-cyan-700 hover:underline font-medium">
                              {e.labelAlterno}
                            </Link>
                          </div>
                        ),
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
