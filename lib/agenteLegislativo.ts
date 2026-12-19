/**
 * Agente de Monitoreo Legislativo
 * 
 * Funciones:
 * 1. Detectar nuevas iniciativas en Gaceta Parlamentaria
 * 2. Monitorear cambios de status en iniciativas existentes
 * 3. Actualizar eventos legislativos (dictámenes, votaciones)
 * 
 * Ejecución: Semanal (cron)
 */

import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase-admin';
import { IniciativaLegislativa } from '@/types';

type InitiativeChange = {
  iniciativaId: string;
  cambios: Record<string, unknown>;
};

interface DeteccionResult {
  nuevasIniciativas: number;
  actualizaciones: number;
  errores: string[];
}

/**
 * Buscar nuevas iniciativas en fuentes oficiales
 * 
 * TODO: Implementar scraping de:
 * - Gaceta Parlamentaria (http://gaceta.diputados.gob.mx/)
 * - SIL (http://sil.gobernacion.gob.mx/portal/)
 * - Senado (https://infosen.senado.gob.mx/)
 */
async function buscarNuevasIniciativas(): Promise<Partial<IniciativaLegislativa>[]> {
  // Por ahora retorna array vacío
  // En producción, aquí iría el scraping de las gacetas
  
  console.log('🔍 Buscando nuevas iniciativas en Gaceta Parlamentaria...');
  
  // Ejemplo de estructura que debería retornar el scraper:
  /*
  return [
    {
      numero: 70,
      titulo: "Nueva iniciativa detectada",
      proponente: "Dip. Juan Pérez",
      partido: "Morena",
      fecha: Timestamp.now(),
      legislatura: "LXVI",
      camara: "diputados",
      descripcion: "Descripción de la iniciativa",
      status: "en_comisiones",
      tipo: "reforma_otra",
      tematicas: ["ia"],
      urlGaceta: "http://...",
      eventos: [...]
    }
  ];
  */
  
  return [];
}

/**
 * Detectar cambio de estatus estrictamente respaldado por texto oficial (SIL / Gaceta).
 * Devuelve null si la página no aporta evidencia concluyente (nunca fabrica cambios).
 */
export function detectarCambioDesdeHtmlOficial(
  html: string,
  statusActual: string
): { nuevoStatus: string; evidencia: string } | null {
  const plano = (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plano || plano.length < 80) return null;

  const reglas: Array<{ status: string; re: RegExp; label: string }> = [
    { status: 'publicada', re: /publicad[ao]\s+en\s+el\s+(?:diario oficial|dof)/i, label: 'Publicada en el DOF' },
    { status: 'aprobada', re: /aprobad[ao]\s+(?:por\s+el\s+pleno|en\s+lo\s+general|por\s+mayoria|por\s+unanimidad)/i, label: 'Aprobada en Pleno' },
    { status: 'dictaminada', re: /dictamen\s+(?:aprobado|emitido|en\s+sentido\s+positivo|de\s+primera\s+lectura)/i, label: 'Dictaminada en comisión' },
    { status: 'desechada_termino', re: /desechad[ao]\s+por\s+(?:t[eé]rmino|conclusi[oó]n\s+de\s+la\s+legislatura)/i, label: 'Desechada por término de legislatura' },
    { status: 'rechazada', re: /desechad[ao]\s+en\s+votaci[oó]n|rechazad[ao]\s+por\s+el\s+pleno/i, label: 'Rechazada' },
  ];

  const actual = (statusActual || '').toLowerCase().trim();
  for (const r of reglas) {
    if (actual === r.status) continue;
    const m = plano.match(r.re);
    if (m) {
      return { nuevoStatus: r.status, evidencia: `${r.label}: "${m[0]}"` };
    }
  }
  return null;
}

/**
 * Monitorear cambios en iniciativas existentes con URL oficial verificable (SIL / Gacetas).
 */
async function monitorearCambios(): Promise<InitiativeChange[]> {
  console.log('📡 Monitoreando cambios en iniciativas existentes...');

  try {
    const db = getAdminDb();
    const snapshot = await db
      .collection('iniciativas')
      .where('status', 'in', ['en_comisiones', 'turnada', 'presentada'])
      .limit(25)
      .get();
    const iniciativasActivas = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as IniciativaLegislativa[];

    console.log(`   Revisando ${iniciativasActivas.length} iniciativas activas con URL oficial`);

    const cambios: InitiativeChange[] = [];
    for (const ini of iniciativasActivas) {
      const url = typeof ini.urlGaceta === 'string' ? ini.urlGaceta.trim() : '';
      if (!/^https?:\/\/(?:www\.)?(?:sil\.gobernacion\.gob\.mx|gaceta\.diputados\.gob\.mx|senado\.gob\.mx)\//i.test(url)) {
        continue;
      }
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'ObservatorioIAMexico/1.0 (+https://www.observatorio-ia-mexico.com)' },
          signal: AbortSignal.timeout(10_000),
          cache: 'no-store',
        });
        if (!res.ok) continue;
        const html = await res.text();
        const hallazgo = detectarCambioDesdeHtmlOficial(html, ini.status || '');
        if (hallazgo) {
          cambios.push({
            iniciativaId: ini.id,
            cambios: {
              status: hallazgo.nuevoStatus,
              estatus: hallazgo.nuevoStatus,
              eventos: FieldValue.arrayUnion({
                fecha: new Date().toISOString(),
                tipo: 'actualizacion_estatus',
                descripcion: `Cambio detectado en fuente oficial: ${hallazgo.evidencia}`,
                fuente: url,
              }),
            },
          });
        }
      } catch {
        // Error de red/timeout en fuente oficial: no fabrica cambios.
      }
    }

    return cambios;
  } catch (error) {
    console.error('Error monitoreando cambios:', error);
    return [];
  }
}

/**
 * Aplicar cambios detectados a Firestore
 */
async function aplicarCambios(cambios: InitiativeChange[]): Promise<number> {
  let actualizaciones = 0;
  const db = getAdminDb();
  
  for (const { iniciativaId, cambios: cambiosData } of cambios) {
    try {
      const docRef = db.collection('iniciativas').doc(iniciativaId);
      await docRef.update({
        ...cambiosData,
        updatedAt: FieldValue.serverTimestamp()
      });
      actualizaciones++;
      console.log(`✅ Iniciativa ${iniciativaId} actualizada`);
    } catch (error) {
      console.error(`❌ Error actualizando iniciativa ${iniciativaId}:`, error);
    }
  }
  
  return actualizaciones;
}

/**
 * Registrar actividad en log
 */
async function registrarActividad(tipo: string, descripcion: string) {
  try {
    const db = getAdminDb();
    await db.collection('actividad_legislativa').add({
      fecha: FieldValue.serverTimestamp(),
      tipo,
      descripcion
    });
  } catch (error) {
    console.error('Error registrando actividad:', error);
  }
}

/**
 * Función principal del agente
 */
export async function ejecutarAgenteLegislativo(): Promise<DeteccionResult> {
  console.log('🤖 Agente Legislativo iniciado');
  console.log(`   Fecha: ${new Date().toISOString()}`);
  
  const result: DeteccionResult = {
    nuevasIniciativas: 0,
    actualizaciones: 0,
    errores: []
  };
  
  try {
    const db = getAdminDb();
    // 1. Buscar nuevas iniciativas
    const nuevas = await buscarNuevasIniciativas();
    
    for (const iniciativa of nuevas) {
      try {
        await db.collection('iniciativas').add({
          ...iniciativa,
          creadoManualmente: false,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
        result.nuevasIniciativas++;
        console.log(`✅ Nueva iniciativa agregada: ${iniciativa.titulo}`);
      } catch (error) {
        result.errores.push(`Error agregando iniciativa: ${error}`);
      }
    }
    
    // 2. Monitorear cambios en existentes
    const cambios = await monitorearCambios();
    result.actualizaciones = await aplicarCambios(cambios);
    
    // 3. Registrar actividad
    await registrarActividad(
      'agente_ejecutado',
      `Agente ejecutado: ${result.nuevasIniciativas} nuevas, ${result.actualizaciones} actualizadas`
    );
    
    console.log('✅ Agente Legislativo completado');
    console.log(`   Nuevas: ${result.nuevasIniciativas}`);
    console.log(`   Actualizadas: ${result.actualizaciones}`);
    console.log(`   Errores: ${result.errores.length}`);
    
  } catch (error) {
    result.errores.push(`Error general: ${error}`);
    console.error('❌ Error en agente legislativo:', error);
  }
  
  return result;
}
