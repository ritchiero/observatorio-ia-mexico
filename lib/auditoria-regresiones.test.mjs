import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { iniciativaDiciembre, indexarIniciativas } from '../data/indice-editorial-16-dic.ts';
import { enriquecerCasoEditorial, aliasCaso241, caso241 } from '../data/casos-ia-editoriales.ts';
import { criteriosDelCaso, fechasJudicialesCaso } from '../types/casos-ia.ts';
import { comisionDe } from './legislacion-meta.ts';
import { normalizarFilaIniciativa, normalizarFilaCaso } from './export-utils.ts';
import { organoDe, logoDeOrgano, jurisdiccionDe } from './hemeroteca-organo.ts';
import { resolverEnlacesActividad } from './historial-enlaces.ts';

const root = path.resolve(import.meta.dirname, '..');

// ============================================================================
// 1) sil-senado-5233098 y extractor comisionDe() contra negaciones / ruido
// ============================================================================
test('1. sil-senado-5233098 refleja el turno oficial del SIL (10 dic 2026) y nunca extrae negaciones', () => {
  assert.equal(iniciativaDiciembre.id, 'sil-senado-5233098');
  assert.equal(iniciativaDiciembre.status, 'turnada');
  assert.equal(iniciativaDiciembre.estatus, 'turnada');
  assert.equal(iniciativaDiciembre.fecha.slice(0, 10), '2026-12-10');
  assert.match(
    iniciativaDiciembre.comision,
    /Comisiones Unidas de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México y de Estudios Legislativos/,
  );
  assert.equal(iniciativaDiciembre.eventos.length, 1);
  assert.equal(iniciativaDiciembre.eventos[0].fecha.slice(0, 10), '2026-12-10');
  assert.doesNotMatch(iniciativaDiciembre.descripcion, /sin turno confirmado|no se abordó/i);

  const extraida = comisionDe(iniciativaDiciembre);
  assert.equal(extraida, iniciativaDiciembre.comision);
  assert.doesNotMatch(extraida || '', /posterior ni una aprobaci/i);

  // Exportación CSV/JSON refleja estatus y comisión reales
  const row = normalizarFilaIniciativa(iniciativaDiciembre);
  assert.equal(row.status, 'turnada');
  assert.equal(row.comision, iniciativaDiciembre.comision);

  // indexarIniciativas inyecta la ficha corregida cuando no existe en Firestore
  const idx = indexarIniciativas([{ id: 'otra', titulo: 'Otra iniciativa' }]);
  assert.equal(idx[0].id, 'sil-senado-5233098');
  assert.equal(idx[0].status, 'turnada');
});

test('1b. comisionDe rechaza negaciones, "comisión de delitos" y fragmentos rotos, pero extrae comisiones reales', () => {
  // Negaciones de turno
  assert.equal(
    comisionDe({
      descripcion: 'Proyecto publicado en Gaceta. No se ha verificado un turno posterior ni una aprobación.',
    }),
    null,
  );
  assert.equal(
    comisionDe({
      descripcion: 'Iniciativa presentada; aún sin turno confirmado a comisiones.',
    }),
    null,
  );
  // Uso penal no parlamentario ("comisión de delitos")
  assert.equal(
    comisionDe({
      descripcion: 'Sanciona la comisión de delitos cuando se utilice inteligencia artificial.',
    }),
    null,
  );
  // Fragmento roto "(Comisión del Senado)"
  assert.equal(
    comisionDe({
      descripcion: 'Propuesta analizada (Comisión del Senado) sobre regulación.',
    }),
    null,
  );
  // Comisiones parlamentarias legítimas
  assert.equal(
    comisionDe({
      descripcion: 'Turno directo a las Comisiones Unidas de Justicia.',
    }),
    'Comisiones Unidas de Justicia',
  );
  assert.equal(
    comisionDe({
      eventos: [{ descripcion: 'Turnada a la Comisión de Educación, para dictamen.' }],
    }),
    'Comisión de Educación',
  );
});

// ============================================================================
// 2) Cruce SJF 2031640 (II.2o.C. J/2 K) vs 2031639 (II.2o.C. J/1 K)
// ============================================================================
test('2. enriquecerCasoEditorial corrige todas las referencias cruzadas en II.2o.C. J/2 K (2031640) y J/1 K (2031639)', async () => {
  // Simula el documento crudo con registros cruzados proveniente de Firestore
  const rawJ2 = {
    id: 'O14s7nZyZPz0Ux0HC2XV',
    nombre: 'Jurisprudencia II.2o.C. J/2 K (12a.) — Inteligencia artificial aplicada en procesos jurisdiccionales (Duodécima Época, enero 2026)',
    expedienteActual: 'Tesis de jurisprudencia II.2o.C. J/2 K (12a.), registro digital 2031639 (y tesis relacionada, registro digital 2031640)',
    tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_jurisdiccionales',
    resumen: 'corresponde a un segundo criterio obligatorio (J/2 K) publicado en enero de 2026, con registro digital 2031639, acompañado del registro 2031640.',
    elementoIA: 'Uso ético de IA',
    trayectoria: [
      {
        orden: 1,
        tribunal: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
        ubicacion: 'Toluca, Estado de México',
        expediente: 'Quejas civiles',
        tipo: 'Queja',
        fechaIngreso: '2025-01-01',
        estado: 'resuelto',
      },
    ],
    documentos: [
      { titulo: 'Tesis registro digital 2031640 — SJF', tipo: 'tesis', url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640' },
      { titulo: 'Tesis registro digital 2031639 — II.2o.C. J/2 K', tipo: 'tesis', url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031639' },
    ],
    fuentes: [
      { titulo: 'Detalle - Tesis - 2031640', url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640' },
      { titulo: 'Blog del Centro de Ética Judicial (referencia a II.2o.C. J/2 K y registro 2031639)', url: 'https://www.centroeticajudicial.org/blog/category/inteligencia-artificial' },
    ],
  };

  const j2 = enriquecerCasoEditorial(rawJ2);
  assert.match(j2.nombre, /II\.2o\.C\. J\/2 K.*2031640/);
  assert.match(j2.expedienteActual, /II\.2o\.C\. J\/2 K.*2031640/);
  assert.doesNotMatch(j2.expedienteActual, /2031639/);
  assert.match(j2.resumen, /2031640[\s\S]*599/);
  assert.match(j2.resumen, /J\/1 K \(12a\.\) con registro digital 2031639/);
  assert.equal(j2.fechaReferencia, '2026-01-09');
  assert.equal(j2.criterio?.clave, 'II.2o.C. J/2 K (12a.)');
  assert.equal(j2.criterio?.registro, '2031640');
  assert.equal(j2.criterio?.fechaPublicacion, '2026-01-09');
  assert.equal(j2.criterio?.fechaResolucion, '2025-11-19');
  // Ningún documento ni fuente atribuye 2031639 a J/2 K
  for (const d of j2.documentos || []) {
    if (d.url.includes('2031639')) assert.match(d.titulo, /J\/1 K/);
    if (d.url.includes('2031640')) assert.match(d.titulo, /J\/2 K/);
  }
  for (const f of j2.fuentes || []) {
    assert.doesNotMatch(f.titulo, /J\/2 K.*2031639/);
  }
  // Exportación conserva el registro correcto 2031640
  const expJ2 = normalizarFilaCaso(j2);
  assert.deepEqual(expJ2.registrosSJF, ['2031640']);
  assert.equal(expJ2.fechaReferencia, '2026-01-09');

  // J/1 K (YYM004raeDDyy4eCxuHG) -> registro 2031639 sobre garantías, sin fecha placeholder 2025-01-01
  const j1 = enriquecerCasoEditorial({
    id: 'YYM004raeDDyy4eCxuHG',
    nombre: 'Jurisprudencia: IA para calcular garantías en amparo (II.2o.C. J/1 K)',
    expedienteActual: 'Jurisprudencia II.2o.C. J/1 K (12a.), reg. 2031639',
    tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_jurisdiccionales',
    resumen: 'Cálculo de garantías',
    elementoIA: 'IA',
    trayectoria: [
      { orden: 1, tribunal: 'Juzgados de Distrito', ubicacion: 'Edomex', expediente: 'Incidente', tipo: 'Garantía', fechaIngreso: '2025-01-01', estado: 'resuelto' },
      { orden: 2, tribunal: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito', ubicacion: 'Toluca', expediente: 'Q 212/2025', tipo: 'Queja', fechaIngreso: '2025-07-29', fechaResolucion: '2025-11-19', estado: 'resuelto' },
    ],
  });
  assert.equal(j1.criterio?.clave, 'II.2o.C. J/1 K (12a.)');
  assert.equal(j1.criterio?.registro, '2031639');
  assert.equal(j1.criterio?.fechaPublicacion, '2026-01-09');
  assert.equal(j1.fechaReferencia, '2026-01-09');
  assert.equal(j1.trayectoria[0].fechaIngreso, '');
  assert.ok(criteriosDelCaso(j1).some((c) => c.registro === '2031639'));

  // Overlay EN de O14s7nZyZPz0Ux0HC2XV presente y consistente
  const casosEn = JSON.parse(await readFile(path.join(root, 'data/i18n/en/casos.json'), 'utf8'));
  assert.ok(casosEn.O14s7nZyZPz0Ux0HC2XV);
  assert.match(casosEn.O14s7nZyZPz0Ux0HC2XV.nombre, /J\/2 K.*2031640/);
  assert.match(casosEn.O14s7nZyZPz0Ux0HC2XV.resumen, /2031640[\s\S]*2031639/);
});

// ============================================================================
// 3) Hemeroteca: atribución de J/1 K y fechas judiciales etiquetadas
// ============================================================================
test('3. Hemeroteca atribuye casos judiciales al tribunal real (nunca al Congreso del Edomex) y rotula fechas', () => {
  const tribunal = 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito';
  const resumenConEdomex =
    'Jurisprudencia por reiteración del Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito (Edomex): IA para calcular garantías.';

  const org = organoDe(tribunal, resumenConEdomex, 'casos');
  assert.equal(org.label, tribunal);
  assert.notEqual(org.label, 'Congreso del Estado de México');
  assert.equal(org.icono, 'scale');

  const logo = logoDeOrgano(tribunal, resumenConEdomex, 'casos');
  assert.equal(logo, '/logos/pjf.svg');

  const jur = jurisdiccionDe(tribunal, 'casos');
  assert.equal(jur, 'Federal');

  // Incluso sin pasar `coleccion`, detectar órgano judicial prevalece sobre "Edomex" en contexto
  assert.equal(organoDe(tribunal, resumenConEdomex).label, tribunal);

  // En legislación local genuina, sí atribuye al Congreso del Estado de México
  assert.equal(organoDe('Congreso del Estado de México', 'Reforma CP Edomex', 'legislacion').label, 'Congreso del Estado de México');

  // fechasJudicialesCaso prioriza Publicación SJF sobre fechaIngreso y rotula explícitamente
  const casoConSjf = enriquecerCasoEditorial({
    id: 'YYM004raeDDyy4eCxuHG',
    nombre: 'J/1 K',
    expedienteActual: 'J/1 K',
    tribunalActual: tribunal,
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_jurisdiccionales',
    resumen: '',
    elementoIA: '',
    trayectoria: [
      { orden: 1, tribunal: 'Juzgados de Distrito', ubicacion: 'Edomex', expediente: 'Inc', tipo: 'Garantía', fechaIngreso: '2025-01-01', estado: 'resuelto' },
      { orden: 2, tribunal, ubicacion: 'Toluca', expediente: 'Q 212/2025', tipo: 'Queja', fechaIngreso: '2025-07-29', fechaResolucion: '2025-11-19', estado: 'resuelto' },
    ],
  });
  const f1 = fechasJudicialesCaso(casoConSjf);
  assert.equal(f1.principal?.fecha, '2026-01-09');
  assert.equal(f1.principal?.etiquetaEs, 'Publicación SJF');
  assert.equal(f1.principal?.etiquetaEn, 'SJF publication');
  assert.equal(f1.resolucion, '2025-11-19');

  // Caso sin SJF ni resolución: rotula explícitamente fechaIngreso como "Ingreso del expediente"
  const fSoloIngreso = fechasJudicialesCaso({
    trayectoria: [{ orden: 1, tribunal: 'Juzgado', ubicacion: 'CDMX', expediente: '1/2026', tipo: 'Amparo', fechaIngreso: '2026-02-10', estado: 'en_proceso' }],
  });
  assert.equal(fSoloIngreso.principal?.fecha, '2026-02-10');
  assert.equal(fSoloIngreso.principal?.etiquetaEs, 'Ingreso del expediente');
  assert.equal(fSoloIngreso.principal?.etiquetaEn, 'Case filed');
});

// ============================================================================
// 4) /informe-2026: KPI leyVigente enlaza exactamente a ?status=publicada
// ============================================================================
test('4. /informe-2026 (ES y EN) enlazan leyVigente a ?status=publicada y LegislacionClient soporta el filtro exacto', async () => {
  const [infEs, infEn, legEs, legEn] = await Promise.all([
    readFile(path.join(root, 'app/informe-2026/page.tsx'), 'utf8'),
    readFile(path.join(root, 'app/en/informe-2026/page.tsx'), 'utf8'),
    readFile(path.join(root, 'app/legislacion/LegislacionClient.tsx'), 'utf8'),
    readFile(path.join(root, 'app/legislacion/LegislacionClientEn.tsx'), 'utf8'),
  ]);

  assert.match(infEs, /href:\s*'\/legislacion\?status=publicada'/);
  assert.doesNotMatch(infEs, /leyVigente[\s\S]{0,160}href:\s*'\/legislacion\?status=aprobada'/);
  assert.match(infEn, /href:\s*'\/en\/legislacion\?status=publicada'/);
  assert.doesNotMatch(infEn, /leyVigente[\s\S]{0,160}href:\s*'\/en\/legislacion\?status=aprobada'/);

  assert.match(legEs, /filtroStatus === 'publicada'/);
  assert.match(legEs, /<option value="publicada">/);
  assert.match(legEn, /filtroStatus === 'publicada'/);
  assert.match(legEn, /<option value="publicada">/);
});

// ============================================================================
// 5) /historial: fichas retiradas no muestran "Ver iniciativa" hacia 404
// ============================================================================
test('5. resolverEnlacesActividad evita enlaces rotos para fichas retiradas y redirige alias canónicos', () => {
  const idsPublicos = {
    anuncios: new Set(['anu-activo']),
    iniciativas: new Set(['sil-senado-5233098', 'ini-activa']),
    casos: new Set([caso241]),
  };

  // Corrección sobre ficha retirada (incluso sin idsPublicos cargados)
  const retirada = resolverEnlacesActividad(
    {
      tipo: 'correccion',
      iniciativaId: 'idlBNGfjRqsjsJ9nvFJw',
      iniciativaTitulo: 'Iniciativa retirada',
      descripcion: 'Ficha retirada tras releer la gaceta: la inteligencia artificial sólo se menciona de paso.',
    },
    null,
    'es',
  );
  assert.equal(retirada.length, 1);
  assert.equal(retirada[0].kind, 'withdrawn');
  assert.equal(retirada[0].hrefAlterno, '/metodologia');

  // Entrada histórica (nueva_iniciativa) cuyo ID ya no existe en el catálogo público
  const historicaAusente = resolverEnlacesActividad(
    {
      tipo: 'nueva_iniciativa',
      iniciativaId: 'idlBNGfjRqsjsJ9nvFJw',
      iniciativaTitulo: 'Iniciativa que luego se retiró',
      descripcion: 'Nueva iniciativa detectada en la Gaceta de Diputados (2026-09-08).',
    },
    idsPublicos,
    'en',
  );
  assert.equal(historicaAusente.length, 1);
  assert.equal(historicaAusente[0].kind, 'withdrawn');
  assert.equal(historicaAusente[0].hrefAlterno, '/en/metodologia');

  // Alias de caso consolidado apunta directo al caso canónico
  const aliasRes = resolverEnlacesActividad(
    { tipo: 'nuevo_caso', casoId: aliasCaso241[0], casoNombre: 'Tesis II.1o.P.2 K' },
    idsPublicos,
    'es',
  );
  assert.equal(aliasRes[0].kind, 'link');
  assert.equal(aliasRes[0].href, `/casos-ia/${caso241}`);

  // Registro activo sí enlaza a su expediente
  const activa = resolverEnlacesActividad(
    { tipo: 'nueva_iniciativa', iniciativaId: 'ini-activa', iniciativaTitulo: 'Reforma IA' },
    idsPublicos,
    'es',
  );
  assert.equal(activa[0].kind, 'link');
  assert.equal(activa[0].href, '/legislacion/ini-activa');
});
