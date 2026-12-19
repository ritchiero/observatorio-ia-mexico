import { getAdminDb } from './firebase-admin';
import { searchWithClaude } from './claude';
import { getDeteccionPrompt, getMonitoreoPrompt, getRecapMensualPrompt } from './prompts';
import { DeteccionResponse, MonitoreoResponse, TriggerTipo, DeteccionResponseConFuentes, MonitoreoResponseConFuentes, TipoFuente, FuenteTipo } from '@/types';
import { Timestamp } from 'firebase-admin/firestore';
import { crearEventoInicial, crearEventoTimeline } from './timeline';
import { tierFuente, esDuplicado, folioFactory } from './expediente';
import { selectMonitoringCandidates, summarizeMonitoringRun } from './monitoring-health';
import { MONITOREO_DEFAULTS, debeDetenerMonitoreo } from './monitoreo-budget';
import { resolverPeriodoRecap } from './recap-periodo';

/**
 * Helper para normalizar fechas de Firestore que pueden ser Timestamp o string ISO
 */
function normalizarFecha(fecha: any): Date | null {
  if (!fecha) return null;
  if (typeof fecha?.toDate === 'function') return fecha.toDate();
  if (typeof fecha === 'string') return new Date(fecha);
  if (fecha instanceof Date) return fecha;
  return null;
}

/**
 * Sanitizar error para logging seguro (sin secretos ni stack traces largos)
 * IMPORTANTE: No incluir claves con valor undefined (Firestore las rechaza)
 */
export function sanitizarError(error: unknown): { tipo: string; mensaje: string; codigo?: string; status?: number } {
  if (error instanceof Error) {
    const result: { tipo: string; mensaje: string; codigo?: string; status?: number } = {
      tipo: error.name || 'Error',
      mensaje: error.message.slice(0, 500),
    };
    
    // Solo incluir codigo/status si están definidos
    const code = (error as any).code;
    if (code !== undefined) {
      result.codigo = String(code);
    }
    
    const status = (error as any).status || (error as any).statusCode;
    if (status !== undefined) {
      result.status = status;
    }
    
    return result;
  }
  return {
    tipo: 'UnknownError',
    mensaje: String(error).slice(0, 500),
  };
}

/**
 * Helper para eliminar recursivamente todas las claves con valor undefined.
 * Defensa adicional para evitar rechazos de Firestore.
 * 
 * IMPORTANTE: solo recursa en objetos planos y arrays. Preserva instancias
 * especiales (Date, Timestamp, FieldValue, etc.) intactas para evitar corrupción.
 */
export function limpiarUndefined(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(limpiarUndefined);
  
  // Solo recursar en objetos planos (plain objects): aquellos cuyo prototipo
  // es Object.prototype o null. Cualquier otra instancia (Date, Timestamp,
  // FieldValue, etc.) se devuelve tal cual.
  const proto = Object.getPrototypeOf(obj);
  if (proto !== Object.prototype && proto !== null) {
    return obj;
  }
  
  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = limpiarUndefined(value);
    }
  }
  return result;
}

export async function ejecutarAgenteDeteccion(
  trigger: TriggerTipo = 'manual',
  opts: { dryRun?: boolean } = {},
) {
  const dryRun = opts.dryRun === true;
  const startTime = Date.now();
  // Deadline interno: terminar con 20s de margen antes del maxDuration de 300s
  const DEADLINE_MS = 280_000;
  const MARGEN_PARSEO_MS = 10_000;
  const isDeadlineExceeded = () => Date.now() - startTime > DEADLINE_MS;
  
  const db = getAdminDb();
  const errores: string[] = [];
  const decisiones: Array<Record<string, unknown>> = [];
  let anunciosEncontrados = 0;
  let turnosClaude = 0;
  let duracionClaudeMs = 0;

  try {
    // Obtener anuncios existentes (título + fuentes + folio) para dedup y folio
    const anunciosSnapshot = await db.collection('anuncios').get();
    const existentes = anunciosSnapshot.docs.map(doc => {
      const d = doc.data();
      const urls = [d.fuenteOriginal, ...(((d.fuentes || []) as Array<{ url?: string }>).map(f => f?.url))]
        .filter((u): u is string => typeof u === 'string');
      return { titulo: d.titulo as string, urls, folio: d.folio as string | undefined };
    });
    const titulosExistentes = existentes.map(e => e.titulo);
    const siguienteFolio = folioFactory('ANU', existentes.map(e => e.folio));

    if (isDeadlineExceeded()) {
      throw new Error('Deadline excedido antes de iniciar búsqueda con Claude');
    }

    // Calcular timeout dinámico: tiempo restante menos margen para parseo y guardado
    const tiempoTranscurrido = Date.now() - startTime;
    const tiempoRestante = DEADLINE_MS - tiempoTranscurrido;
    const timeoutClaude = Math.max(30_000, tiempoRestante - MARGEN_PARSEO_MS);

    // Ejecutar búsqueda con Claude
    const prompt = getDeteccionPrompt(titulosExistentes);
    const claudeResult = await searchWithClaude({ 
      prompt, 
      timeoutMs: timeoutClaude 
    });

    turnosClaude = claudeResult.turnos;
    duracionClaudeMs = claudeResult.duracionMs;

    if (isDeadlineExceeded()) {
      throw new Error('Deadline excedido después de búsqueda con Claude');
    }

    // Parsear respuesta JSON
    let deteccion: DeteccionResponseConFuentes;
    try {
      // Extraer JSON de la respuesta (puede venir con texto adicional)
      const jsonMatch = claudeResult.texto.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No se encontró JSON en la respuesta');
      }
      deteccion = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      throw new Error(`Respuesta invalida del agente de deteccion: ${parseError}`);
    }

    // Guardar nuevos anuncios (con guardrails: dedup → verificación → folio)
    for (const anuncio of deteccion.nuevos_anuncios) {
      if (isDeadlineExceeded()) {
        errores.push('Deadline excedido durante el guardado de anuncios');
        break;
      }
      
      try {
        const urls = [anuncio.fuente_url, ...((anuncio.fuentes_adicionales || []).map(f => f.url))]
          .filter((u): u is string => typeof u === 'string');

        // GUARDRAIL 1 — dedup por folio/título/fuente: si ya existe, NO duplicar.
        const dup = esDuplicado(anuncio.titulo, urls, existentes);
        if (dup.dup) {
          decisiones.push({ titulo: anuncio.titulo, accion: 'omitido_duplicado', razon: dup.razon });
          continue;
        }

        // GUARDRAIL 2 — verificación: sin fuente creíble entra como pendiente (oculto).
        const tier = tierFuente(urls);
        const pendiente = tier === 'sin_verificar';

        // FOLIO de expediente para el alta nueva.
        const anio = (anuncio.fecha_anuncio || '').slice(0, 4);
        const folio = siguienteFolio(anio);

        decisiones.push({ titulo: anuncio.titulo, accion: pendiente ? 'alta_pendiente' : 'alta', folio, tier });

        if (dryRun) { anunciosEncontrados++; continue; }

        // Registrar en memoria para dedup dentro de la misma corrida.
        existentes.push({ titulo: anuncio.titulo, urls, folio });

        const anuncioRef = db.collection('anuncios').doc();
        await anuncioRef.set({
          id: anuncioRef.id,
          folio,
          titulo: anuncio.titulo,
          descripcion: anuncio.descripcion,
          fechaAnuncio: Timestamp.fromDate(new Date(anuncio.fecha_anuncio)),
          fechaPrometida: anuncio.fecha_prometida
            ? Timestamp.fromDate(new Date(anuncio.fecha_prometida))
            : null,
          responsable: anuncio.responsable,
          dependencia: anuncio.dependencia,
          fuenteOriginal: anuncio.fuente_url,
          citaPromesa: anuncio.cita_promesa,
          status: 'prometido',
          actualizaciones: [],
          creadoManualmente: false,
          // Rastro del heartbeat + reja de verificación
          origen: 'heartbeat',
          nivelFuente: tier,
          oculto: pendiente,
          estadoRevision: pendiente ? 'pendiente' : 'publicado',
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        // Solo publicamos en timeline/actividad lo verificado (no los pendientes).
        if (!pendiente) {
          try {
            const fuentesAdicionales = (anuncio.fuentes_adicionales || []).map(f => ({
              tipo: f.tipo as FuenteTipo,
              url: f.url,
              titulo: f.titulo,
              fecha: Timestamp.fromDate(new Date(anuncio.fecha_anuncio)) as any,
              fechaPublicacion: new Date(anuncio.fecha_anuncio),
            }));

            await crearEventoInicial({
              anuncioId: anuncioRef.id,
              titulo: anuncio.titulo,
              fechaAnuncio: new Date(anuncio.fecha_anuncio),
              responsable: anuncio.responsable,
              citaPromesa: anuncio.cita_promesa,
              fuenteOriginal: anuncio.fuente_url,
              fuentesAdicionales,
            });
          } catch (timelineError) {
            errores.push(`Error al crear evento de timeline: ${timelineError}`);
          }

          await db.collection('actividad').add({
            fecha: Timestamp.now(),
            tipo: 'nuevo_anuncio',
            anuncioId: anuncioRef.id,
            anuncioTitulo: anuncio.titulo,
            descripcion: `Nuevo anuncio detectado (${folio}): ${anuncio.titulo}`,
          });
        }

        anunciosEncontrados++;
      } catch (error) {
        errores.push(`Error al guardar anuncio "${anuncio.titulo}": ${error}`);
      }
    }

    // Guardar log del agente (omitido en dry-run para no escribir nada)
    const duracionMs = Date.now() - startTime;
    if (!dryRun) {
      await db.collection('agenteLogs').add({
        tipo: 'deteccion',
        fecha: Timestamp.now(),
        duracionMs,
        anunciosEncontrados,
        actualizacionesDetectadas: 0,
        errores,
        rawResponse: claudeResult.texto,
        trigger,
        claudeMeta: {
          turnos: turnosClaude,
          duracionMs: duracionClaudeMs,
        },
      });

      const parcial = errores.length > 0;

      // Registrar actividad de ejecución
      await db.collection('actividad').add({
        fecha: Timestamp.now(),
        tipo: parcial ? 'agente_parcial' : 'agente_ejecutado',
        descripcion: parcial
          ? `El agente de detección encontró ${anunciosEncontrados} anuncio(s), pero completó la corrida con ${errores.length} error(es). El detalle quedó en el registro interno.`
          : `Agente de detección ejecutado. ${anunciosEncontrados} nuevo(s) anuncio(s) encontrado(s).`,
      });
    }

    return {
      success: true,
      partial: errores.length > 0,
      dryRun,
      anunciosEncontrados,
      decisiones,
      errores,
      duracionMs,
    };
  } catch (error) {
    const duracionMs = Date.now() - startTime;
    const errorMsg = error instanceof Error ? error.message : String(error);
    const esTimeout = errorMsg.toLowerCase().includes('timeout') || 
                      errorMsg.toLowerCase().includes('deadline') ||
                      errorMsg.toLowerCase().includes('cancelada') ||
                      duracionMs > 270_000;
    errores.push(`Error general: ${errorMsg}`);

    // Mejorar detección de fase basándose en el mensaje de error
    let fase = 'desconocida';
    if (errorMsg.includes('búsqueda') || errorMsg.includes('Claude') || errorMsg.includes('cancelada')) {
      fase = 'busqueda_claude';
    } else if (errorMsg.includes('parsear') || errorMsg.includes('JSON')) {
      fase = 'parseo_json';
    } else if (errorMsg.includes('guardar') || errorMsg.includes('Firestore')) {
      fase = 'guardado_firestore';
    } else if (errorMsg.includes('Deadline')) {
      fase = duracionClaudeMs > 0 ? 'guardado_firestore' : 'busqueda_claude';
    }

    // Guardar log de error con detalles
    await db.collection('agenteLogs').add({
      tipo: 'deteccion',
      fecha: Timestamp.now(),
      duracionMs,
      anunciosEncontrados: 0,
      actualizacionesDetectadas: 0,
      errores,
      rawResponse: '',
      trigger,
      error: {
        mensaje: errorMsg,
        esTimeout,
        fase,
      },
      claudeMeta: turnosClaude > 0 ? {
        turnos: turnosClaude,
        duracionMs: duracionClaudeMs,
      } : undefined,
    });

    // OIA-012: una corrida FALLIDA debe dejar rastro en la bitácora pública.
    // Antes solo se escribía en `agenteLogs` (interno), así que un agente muerto
    // se veía idéntico a un mes sin noticias: el fallo de jul-ago 2026 pasó 20
    // corridas inadvertido por esto.
    await db.collection('actividad').add({
      fecha: Timestamp.now(),
      tipo: 'agente_fallo',
      descripcion: esTimeout
        ? 'El agente de detección excedió el tiempo límite y no pudo completar la revisión de fuentes. El detalle quedó en el registro interno.'
        : 'El agente de detección falló y no pudo completar la revisión de fuentes. El detalle quedó en el registro interno.',
    });

    return {
      success: false,
      anunciosEncontrados: 0,
      errores,
      duracionMs,
      esTimeout,
    };
  }
}

export async function ejecutarAgenteMonitoreo(
  trigger: TriggerTipo = 'manual',
  opts: { limit?: number; maxSearches?: number; timeoutPorLlamada?: number; deadlineMs?: number } = {},
) {
  // R2: Usar defaults centralizados de monitoreo-budget.ts
  const LIMIT = opts.limit ?? MONITOREO_DEFAULTS.LIMIT;
  const MAX_SEARCHES = opts.maxSearches ?? MONITOREO_DEFAULTS.MAX_SEARCHES;
  const TIMEOUT_POR_LLAMADA_MS = opts.timeoutPorLlamada ?? MONITOREO_DEFAULTS.TIMEOUT_POR_LLAMADA_MS;
  const DEADLINE_MS = opts.deadlineMs ?? MONITOREO_DEFAULTS.DEADLINE_MS;
  const startTime = Date.now();
  const isDeadlineExceeded = () => Date.now() - startTime > DEADLINE_MS;
  
  const db = getAdminDb();
  const errores: string[] = [];
  let actualizacionesDetectadas = 0;
  let verificacionesExitosas = 0;
  let verificacionesFallidas = 0;
  let turnosTotales = 0;
  let duracionClaudeTotalMs = 0;
  let primerErrorDetallado: ReturnType<typeof sanitizarError> | null = null;
  // C5: Registrar duración y resultado de cada verificación
  const verificacionesLog: Array<{ anuncio: string; duracionMs: number; resultado: 'exito' | 'fallo'; error?: string }> = [];

  try {
    // Obtener todos los anuncios
    const anunciosSnapshot = await db.collection('anuncios').get();
    const anuncios = anunciosSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Array<{
      id: string;
      titulo: string;
      descripcion: string;
      fechaAnuncio: { toDate: () => Date };
      fechaPrometida: { toDate: () => Date } | null;
      responsable: string;
      status: string;
      actualizaciones: unknown[];
      [key: string]: unknown;
    }>;

    // La rotacion usa un cursor propio. `updatedAt` no cambia cuando una revision
    // no encuentra noticias, por lo que antes se elegian los mismos 12 expedientes
    // en cada corrida y el resto podia quedar sin revisar indefinidamente.
    // Los incumplidos tambien vuelven a la cola: pueden aparecer pruebas tardias
    // que rehabiliten el estatus o agreguen contexto al retraso.
    const candidatos = selectMonitoringCandidates(anuncios, LIMIT);

    // Monitorear cada anuncio del lote rotado
    for (const anuncio of candidatos) {
      if (isDeadlineExceeded()) {
        errores.push('Deadline excedido durante el monitoreo de anuncios');
        break;
      }

      const verificacionStartTime = Date.now();
      try {
        // R2: Usar función centralizada para regla de parada
        const tiempoTranscurrido = Date.now() - startTime;
        const parada = debeDetenerMonitoreo(tiempoTranscurrido, {
          deadlineMs: DEADLINE_MS,
          timeoutPorLlamadaMs: TIMEOUT_POR_LLAMADA_MS,
        });
        
        if (parada.debeDetener) {
          const candidatosRestantes = candidatos.length - verificacionesExitosas - verificacionesFallidas;
          console.log(
            `[MONITOREO] STOP: ${parada.razon}. ` +
            `Deteniendo con ${candidatosRestantes} candidatos restantes.`
          );
          errores.push(
            `Tiempo insuficiente para continuar: ${parada.razon}. ` +
            `${candidatosRestantes} candidatos omitidos.`
          );
          break;
        }
        
        // Logging detallado para diagnóstico
        console.log(
          `[MONITOREO] Anuncio ${verificacionesExitosas + verificacionesFallidas + 1}/${candidatos.length}: ` +
          `"${anuncio.titulo.slice(0, 50)}..." | ` +
          `Transcurrido: ${tiempoTranscurrido}ms | ` +
          `Restante: ${parada.tiempoRestante}ms | ` +
          `Timeout fijo: ${TIMEOUT_POR_LLAMADA_MS}ms`
        );

        // Normalizar fechas que pueden ser Timestamp o string
        const fechaAnuncio = normalizarFecha(anuncio.fechaAnuncio);
        const fechaPrometida = normalizarFecha(anuncio.fechaPrometida);

        if (!fechaAnuncio) {
          throw new Error('fechaAnuncio inválida o nula');
        }

        const prompt = getMonitoreoPrompt({
          titulo: anuncio.titulo,
          descripcion: anuncio.descripcion,
          fechaAnuncio: fechaAnuncio.toISOString().split('T')[0],
          fechaPrometida: fechaPrometida ? fechaPrometida.toISOString().split('T')[0] : null,
          responsable: anuncio.responsable,
          status: anuncio.status,
        });

        const claudeResult = await searchWithClaude({ 
          prompt,
          timeoutMs: TIMEOUT_POR_LLAMADA_MS,
          maxSearches: MAX_SEARCHES,
          globalDeadline: startTime + DEADLINE_MS, // Deadline global del agente
        });

        turnosTotales += claudeResult.turnos;
        duracionClaudeTotalMs += claudeResult.duracionMs;

        // Parsear respuesta
        let monitoreo: MonitoreoResponseConFuentes;
        try {
          const jsonMatch = claudeResult.texto.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            throw new Error('No se encontró JSON en la respuesta');
          }
          monitoreo = JSON.parse(jsonMatch[0]);
        } catch (parseError) {
          errores.push(`Error al parsear respuesta para "${anuncio.titulo}": ${parseError}`);
          
          // Capturar detalles del primer error también en parseo JSON
          if (!primerErrorDetallado) {
            primerErrorDetallado = sanitizarError(parseError);
          }
          
          verificacionesFallidas++;
          continue;
        }

        const ultimaVerificacionAt = Timestamp.now();

        // Si hay actualización, guardarla
        if (monitoreo.hay_actualizacion && monitoreo.actualizacion) {
          const actualizacion: Record<string, unknown> = {
            fecha: Timestamp.now(),
            descripcion: monitoreo.actualizacion.descripcion,
            fuente: monitoreo.actualizacion.fuente_url,
            cambioStatus: monitoreo.cambio_status_recomendado,
          };

          // Solo incluir statusAnterior/statusNuevo si hubo cambio de status
          if (monitoreo.cambio_status_recomendado) {
            actualizacion.statusAnterior = anuncio.status;
            actualizacion.statusNuevo = monitoreo.nuevo_status;
          }

          const actualizaciones = anuncio.actualizaciones || [];
          actualizaciones.push(actualizacion);

          const updateData: Record<string, unknown> = {
            actualizaciones,
            updatedAt: Timestamp.now(),
            ultimaVerificacionAt,
          };

          // Cambiar status si es recomendado
          if (monitoreo.cambio_status_recomendado && monitoreo.nuevo_status) {
            updateData.status = monitoreo.nuevo_status;
          }

          // IMPORTANTE: Hacer el update PRIMERO, luego registrar actividad
          try {
            await db.collection('anuncios').doc(anuncio.id).update(updateData);
          } catch (updateError) {
            errores.push(`Error al actualizar "${anuncio.titulo}": ${updateError}`);
            verificacionesFallidas++;
            continue;
          }

          // Solo registrar actividad si el update tuvo éxito
          if (monitoreo.cambio_status_recomendado && monitoreo.nuevo_status) {
            await db.collection('actividad').add({
              fecha: Timestamp.now(),
              tipo: 'cambio_status',
              anuncioId: anuncio.id,
              anuncioTitulo: anuncio.titulo,
              descripcion: `Status cambió de "${anuncio.status}" a "${monitoreo.nuevo_status}": ${monitoreo.justificacion}`,
            });
          } else {
            await db.collection('actividad').add({
              fecha: Timestamp.now(),
              tipo: 'actualizacion',
              anuncioId: anuncio.id,
              anuncioTitulo: anuncio.titulo,
              descripcion: monitoreo.actualizacion.descripcion,
            });
          }
          
          // Crear evento en el timeline
          try {
            const fuentesAdicionales = (monitoreo.actualizacion.fuentes_adicionales || []).map(f => ({
              tipo: f.tipo as FuenteTipo,
              url: f.url,
              titulo: f.titulo,
              medio: f.medio,
              fecha: Timestamp.now() as any,
              fechaPublicacion: new Date(),
            }));

            await crearEventoTimeline({
              anuncioId: anuncio.id,
              fecha: new Date(),
              tipo: monitoreo.actualizacion.tipo_evento || 'actualizacion',
              titulo: monitoreo.cambio_status_recomendado 
                ? `Cambio de status: ${monitoreo.nuevo_status}`
                : 'Actualización detectada',
              descripcion: monitoreo.actualizacion.descripcion,
              fuentes: [
                {
                  tipo: 'nota_prensa' as FuenteTipo,
                  url: monitoreo.actualizacion.fuente_url,
                  titulo: monitoreo.actualizacion.descripcion,
                  fecha: Timestamp.now() as any,
                  fechaPublicacion: new Date(),
                },
                ...fuentesAdicionales,
              ],
              citaTextual: monitoreo.actualizacion.cita_textual,
              responsable: anuncio.responsable,
              impacto: monitoreo.actualizacion.impacto || 'neutral',
            });
          } catch (timelineError) {
            errores.push(`Error al crear evento de timeline para "${anuncio.titulo}": ${timelineError}`);
          }
          
          actualizacionesDetectadas++;
        } else {
          // Mover el expediente al final de la cola aunque no haya novedad.
          await db.collection('anuncios').doc(anuncio.id).update({ ultimaVerificacionAt });
        }
        
        // C5: Registrar verificación exitosa con duración
        const verificacionDuracionMs = Date.now() - verificacionStartTime;
        verificacionesLog.push({
          anuncio: anuncio.titulo.slice(0, 80),
          duracionMs: verificacionDuracionMs,
          resultado: 'exito',
        });
        verificacionesExitosas++;
      } catch (error) {
        // C2: Leer name y timeout de forma consistente para errores y actividad
        let errorMsg = error instanceof Error ? error.message : String(error);
        const errorObj = error as any;
        
        // Leer tipo, elapsed y timeoutMs (no type/timeout por separado)
        if (errorObj.name && errorObj.elapsed !== undefined) {
          const timeoutInfo = errorObj.timeoutMs !== undefined ? ` (timeout ${errorObj.timeoutMs}ms)` : '';
          errorMsg = `${errorObj.name} tras ${errorObj.elapsed}ms${timeoutInfo}`;
        }
        
        errores.push(`Error al monitorear "${anuncio.titulo}": ${errorMsg}`);
        
        // Capturar detalles del primer error para diagnóstico
        if (!primerErrorDetallado) {
          primerErrorDetallado = sanitizarError(error);
        }
        
        // C5: Registrar verificación fallida con duración y error
        const verificacionDuracionMs = Date.now() - verificacionStartTime;
        verificacionesLog.push({
          anuncio: anuncio.titulo.slice(0, 80),
          duracionMs: verificacionDuracionMs,
          resultado: 'fallo',
          error: errorMsg.slice(0, 200),
        });
        verificacionesFallidas++;
      }
    }

    const salud = summarizeMonitoringRun({
      candidates: candidatos.length,
      successfulChecks: verificacionesExitosas,
      failedChecks: verificacionesFallidas,
    });

    // Guardar log del agente (con defensa adicional contra undefined)
    const duracionMs = Date.now() - startTime;
    
    // C5 + R4: Calcular resumen de duraciones para actividad (incluso si falla)
    const duracionPromedio = verificacionesLog.length > 0
      ? Math.round(verificacionesLog.reduce((sum, v) => sum + v.duracionMs, 0) / verificacionesLog.length)
      : 0;
    const duracionMaxima = verificacionesLog.length > 0
      ? Math.max(...verificacionesLog.map(v => v.duracionMs))
      : 0;
    
    const logData = limpiarUndefined({
      tipo: 'monitoreo',
      fecha: Timestamp.now(),
      duracionMs,
      anunciosEncontrados: 0,
      actualizacionesDetectadas,
      candidatos: candidatos.length,
      verificacionesExitosas,
      verificacionesFallidas,
      errores,
      rawResponse: '',
      trigger,
      primerError: primerErrorDetallado,
      verificaciones: verificacionesLog, // C5: log detallado por verificación
      claudeMeta: turnosTotales > 0 ? {
        turnos: turnosTotales,
        duracionMs: duracionClaudeTotalMs,
      } : undefined,
    });
    
    try {
      await db.collection('agenteLogs').add(logData);
    } catch (logError) {
      // Si el log interno falla, NO debe impedir escribir actividad
      console.error('[MONITOREO] Error al escribir agenteLogs:', logError);
    }

    // Una corrida con cero actualizaciones solo cuenta como "sin novedad" si
    // hubo revisiones validas. Los fallos totales y parciales quedan separados.
    const tipoActividad = !salud.success
      ? 'agente_fallo'
      : salud.partial
        ? 'agente_parcial'
        : 'agente_ejecutado';
    
    // Resumen del primer error para diagnóstico (máximo 100 caracteres)
    const resumenError = primerErrorDetallado 
      ? ` (${primerErrorDetallado.tipo}: ${primerErrorDetallado.mensaje.slice(0, 100)})`
      : '';
    
    // C5 + R4: Incluir resumen de duraciones en la descripción de actividad (incluso en fallo)
    const resumenDuraciones = verificacionesLog.length > 0
      ? ` Duración promedio: ${duracionPromedio}ms, máxima: ${duracionMaxima}ms.`
      : '';
    
    const descripcionActividad = !salud.success
      ? `El agente de monitoreo falló en las ${verificacionesFallidas} verificaciones del lote${resumenError}.${resumenDuraciones} El detalle quedó en el registro interno.`
      : salud.partial
        ? `El agente de monitoreo completó ${verificacionesExitosas} de ${candidatos.length} verificaciones; ${verificacionesFallidas} fallaron${resumenError}. Detectó ${actualizacionesDetectadas} actualización(es).${resumenDuraciones}`
        : `Agente de monitoreo ejecutado. ${verificacionesExitosas} expediente(s) revisado(s) y ${actualizacionesDetectadas} actualización(es) detectada(s).${resumenDuraciones}`;

    await db.collection('actividad').add({
      fecha: Timestamp.now(),
      tipo: tipoActividad,
      descripcion: descripcionActividad,
    });

    return {
      success: salud.success,
      partial: salud.partial,
      actualizacionesDetectadas,
      candidatos: candidatos.length,
      verificacionesExitosas,
      verificacionesFallidas,
      errores,
      duracionMs,
    };
  } catch (error) {
    const duracionMs = Date.now() - startTime;
    const errorMsg = error instanceof Error ? error.message : String(error);
    const esTimeout = errorMsg.toLowerCase().includes('timeout') || 
                      errorMsg.toLowerCase().includes('deadline') ||
                      errorMsg.toLowerCase().includes('cancelada') ||
                      duracionMs > 270_000;
    errores.push(`Error general: ${errorMsg}`);
    
    if (!primerErrorDetallado) {
      primerErrorDetallado = sanitizarError(error);
    }

    // Guardar log de error (con defensa adicional contra undefined)
    const logData = limpiarUndefined({
      tipo: 'monitoreo',
      fecha: Timestamp.now(),
      duracionMs,
      anunciosEncontrados: 0,
      actualizacionesDetectadas: 0,
      errores,
      rawResponse: '',
      trigger,
      primerError: primerErrorDetallado,
      error: {
        mensaje: errorMsg,
        esTimeout,
      },
      claudeMeta: turnosTotales > 0 ? {
        turnos: turnosTotales,
        duracionMs: duracionClaudeTotalMs,
      } : undefined,
    });
    
    try {
      await db.collection('agenteLogs').add(logData);
    } catch (logError) {
      // Si el log interno falla, NO debe impedir escribir actividad
      console.error('[MONITOREO] Error al escribir agenteLogs:', logError);
    }

    // Mismo criterio que en detección: el fallo se publica, no se esconde.
    const resumenError = primerErrorDetallado 
      ? ` (${primerErrorDetallado.tipo}: ${primerErrorDetallado.mensaje.slice(0, 100)})`
      : '';
    
    await db.collection('actividad').add({
      fecha: Timestamp.now(),
      tipo: 'agente_fallo',
      descripcion: esTimeout
        ? 'El agente de monitoreo excedió el tiempo límite durante la revisión de estatus. El detalle quedó en el registro interno.'
        : `El agente de monitoreo falló antes de completar la revisión de estatus${resumenError}. El detalle quedó en el registro interno.`,
    });

    return {
      success: false,
      actualizacionesDetectadas: 0,
      candidatos: 0,
      verificacionesExitosas: 0,
      verificacionesFallidas: 0,
      errores,
      duracionMs,
      esTimeout,
    };
  }
}

export async function ejecutarAgenteRecapMensual(
  trigger: TriggerTipo = 'manual',
  periodo: { mes?: number; anio?: number } = {},
) {
    const startTime = Date.now();
    const DEADLINE_MS = 280_000;
    const MARGEN_PARSEO_MS = 10_000;
    const db = getAdminDb();
    const errores: string[] = [];
    let turnosClaude = 0;
    let duracionClaudeMs = 0;

    try {
          const { mes: mesRecap, anio: anioRecap } = resolverPeriodoRecap(new Date(), periodo);
          const meses = ['enero','febrero','marzo','abril','mayo','junio',
                                            'julio','agosto','septiembre','octubre','noviembre','diciembre'];
          const mesLabel = meses[mesRecap - 1];

          // Verificar si ya existe recap de este mes
          const existente = await db.collection('recapsMensuales')
            .where('mes', '==', mesRecap)
            .where('anio', '==', anioRecap)
            .get();

          if (!existente.empty) {
                  return {
                            success: true,
                            mensaje: `Recap de ${mesLabel} ${anioRecap} ya existe. Saltando.`,
                            duracionMs: Date.now() - startTime,
                            errores: [],
                  };
          }

          const inicioMes = new Date(Date.UTC(anioRecap, mesRecap - 1, 1));
          const finMes = new Date(Date.UTC(anioRecap, mesRecap, 0, 23, 59, 59, 999));
          const enMes = (val: unknown): boolean => {
            if (!val) return false;
            const obj = val as { toDate?: () => Date };
            const d = typeof obj?.toDate === 'function' ? obj.toDate() : new Date(String(val));
            return Number.isFinite(d.getTime()) && d >= inicioMes && d <= finMes;
          };

          // Recopilar datos de anuncios públicos (excluyendo ocultos)
          const anunciosSnap = await db.collection('anuncios').get();
          const anuncios = anunciosSnap.docs
            .map((doc) => doc.data())
            .filter((d) => d.oculto !== true)
            .map((d) => {
              const actualizaciones = d.actualizaciones || [];
              const actualizacionesDelMes = actualizaciones
                .filter((a: any) => enMes(a.fecha))
                .map((a: any) => a.descripcion || '');

              return {
                titulo: d.titulo,
                status: d.status,
                statusAnterior: actualizaciones.find((a: any) => a.statusAnterior)?.statusAnterior,
                responsable: d.responsable,
                dependencia: d.dependencia,
                actualizacionesDelMes,
              };
            });

          const statsTracker = {
            totalAnuncios: anuncios.length,
            operando: anuncios.filter((a) => a.status === 'operando').length,
            enDesarrollo: anuncios.filter((a) => a.status === 'en_desarrollo').length,
            prometido: anuncios.filter((a) => a.status === 'prometido').length,
            incumplido: anuncios.filter((a) => a.status === 'incumplido').length,
            concluido: anuncios.filter((a) => a.status === 'concluido').length,
            abandonado: anuncios.filter((a) => a.status === 'abandonado').length,
          };

          // Recopilar datos de iniciativas públicas (excluyendo ocultas)
          const iniciativasSnap = await db.collection('iniciativas').get();
          const iniciativasDocs = iniciativasSnap.docs.map((d) => d.data()).filter((i) => i.oculto !== true);
          const totalIniciativas = iniciativasDocs.length;
          const stIni = (i: any) => String(i.status || i.estatus || '').toLowerCase();
          const activas = iniciativasDocs.filter((i: any) =>
            /en_comision|turnad|presentad|sin_turno|dictam|pendiente|proceso|discusion/.test(stIni(i))
          ).length;
          const aprobadas = iniciativasDocs.filter((i: any) => /aprobad|publicad|vigente/.test(stIni(i))).length;
          const desechadas = iniciativasDocs.filter((i: any) => /desechad|archivad|rechazad|retirad/.test(stIni(i))).length;
          const nuevasIniciativasMes = iniciativasDocs.filter((i: any) => enMes(i.fecha) || enMes(i.createdAt));
          const cambiosStatusDelMes: { titulo: string; statusAnterior: string; statusNuevo: string }[] = [];
          for (const i of iniciativasDocs) {
            const evs = Array.isArray(i.eventos) ? i.eventos : [];
            for (const ev of evs) {
              if (enMes(ev?.fecha) && ev?.descripcion) {
                cambiosStatusDelMes.push({
                  titulo: String(i.titulo || '').slice(0, 120),
                  statusAnterior: String(ev.tipo || 'en_comisiones'),
                  statusNuevo: String(i.status || i.estatus || ev.resultado || ev.descripcion).slice(0, 120),
                });
              }
            }
          }

          // Recopilar datos de casos judiciales públicos (excluyendo ocultos)
          const casosSnap = await db.collection('casos_ia').get();
          const casosDocs = casosSnap.docs.map((d) => d.data()).filter((c) => c.oculto !== true);
          const totalCasos = casosDocs.length;
          const conCriterio = casosDocs.filter(
            (c: any) => c.criterio?.tiene || (Array.isArray(c.criterios) && c.criterios.some((x: any) => x?.tiene))
          ).length;
          const nuevosCasosMes = casosDocs.filter(
            (c: any) => enMes(c.fechaReferencia) || enMes(c.fechaRegistroEditorial) || enMes(c.createdAt)
          );

          // Construir prompt y llamar a Claude
          const prompt = getRecapMensualPrompt({
            mes: mesLabel,
            anio: String(anioRecap),
            anuncios,
            iniciativas: {
              total: totalIniciativas,
              activas,
              aprobadas,
              desechadas,
              nuevasDelMes: nuevasIniciativasMes.length,
              cambiosStatusDelMes: cambiosStatusDelMes.slice(0, 12),
            },
            casosJudiciales: {
              total: totalCasos,
              conCriterio,
              nuevosDelMes: nuevosCasosMes.length,
              resumenNuevos: nuevosCasosMes.slice(0, 8).map((c: any) => `${c.nombre || c.expedienteActual}: ${String(c.resumen || '').slice(0, 140)}`),
            },
            statsTracker,
          });

          // Calcular timeout dinámico
          const tiempoTranscurrido = Date.now() - startTime;
          const tiempoRestante = DEADLINE_MS - tiempoTranscurrido;
          const timeoutClaude = Math.max(30_000, tiempoRestante - MARGEN_PARSEO_MS);

          const claudeResult = await searchWithClaude({ 
                  prompt, 
                  maxTokens: 4096,
                  timeoutMs: timeoutClaude,
          });

          turnosClaude = claudeResult.turnos;
          duracionClaudeMs = claudeResult.duracionMs;

          // Parsear respuesta
          let recap: any;
          try {
                  const jsonMatch = claudeResult.texto.match(/\{[\s\S]*\}/);
                  if (!jsonMatch) throw new Error('No se encontró JSON en la respuesta');
                  recap = JSON.parse(jsonMatch[0]);
          } catch (parseError) {
                  errores.push(`Error al parsear respuesta: ${parseError}`);
                  throw parseError;
          }

          // Guardar recap en Firestore
          const recapRef = db.collection('recapsMensuales').doc();
          await recapRef.set({
                  id: recapRef.id,
                  mes: mesRecap,
                  anio: anioRecap,
                  mesLabel,
                  titulo: recap.titulo,
                  subtitulo: recap.subtitulo,
                  contenido: recap.contenido,
                  datosClave: recap.datos_clave || [],
                  veredicto: recap.veredicto,
                  fuentesConsultadas: recap.fuentes_consultadas || [],
                  statsSnapshot: {
                            ...statsTracker,
                            totalIniciativas,
                            iniciativasActivas: activas,
                            totalCasos,
                  },
                  rawResponse: claudeResult.texto,
                  duracionMs: Date.now() - startTime,
                  trigger,
                  createdAt: Timestamp.now(),
          });

          // Log del agente
          const duracionMs = Date.now() - startTime;
          await db.collection('agenteLogs').add({
                  tipo: 'recap_mensual',
                  fecha: Timestamp.now(),
                  duracionMs,
                  anunciosEncontrados: 0,
                  actualizacionesDetectadas: 0,
                  errores,
                  rawResponse: claudeResult.texto,
                  trigger,
                  claudeMeta: {
                          turnos: turnosClaude,
                          duracionMs: duracionClaudeMs,
                  },
          });

          // Registrar en actividad
          await db.collection('actividad').add({
                  fecha: Timestamp.now(),
                  tipo: 'agente_ejecutado',
                  descripcion: `Recap mensual de ${mesLabel} ${anioRecap} generado: "${recap.titulo}"`,
          });

          return {
                  success: true,
                  recapId: recapRef.id,
                  titulo: recap.titulo,
                  errores,
                  duracionMs,
          };
    } catch (error) {
          const duracionMs = Date.now() - startTime;
          const errorMsg = error instanceof Error ? error.message : String(error);
          const esTimeout = errorMsg.toLowerCase().includes('timeout') || 
                            errorMsg.toLowerCase().includes('deadline') ||
                            errorMsg.toLowerCase().includes('cancelada') ||
                            duracionMs > 270_000;
          errores.push(`Error general: ${errorMsg}`);

          await db.collection('agenteLogs').add({
                  tipo: 'recap_mensual',
                  fecha: Timestamp.now(),
                  duracionMs,
                  anunciosEncontrados: 0,
                  actualizacionesDetectadas: 0,
                  errores,
                  rawResponse: '',
                  trigger,
                  error: {
                          mensaje: errorMsg,
                          esTimeout,
                  },
                  claudeMeta: turnosClaude > 0 ? {
                          turnos: turnosClaude,
                          duracionMs: duracionClaudeMs,
                  } : undefined,
          });

          return { success: false, errores, duracionMs, esTimeout };
    }
}
