import test from 'node:test';
import assert from 'node:assert/strict';

import { esUrlOficial, nivelConfianza } from './nivelConfianza.ts';
import { evaluarPlazo } from './plazo-verificacion.ts';
import { criteriosDelCaso, urlSjfTesis, citaJuridicaCaso } from '../types/casos-ia.ts';
import { enriquecerCasoEditorial, casosEditoriales } from '../data/casos-ia-editoriales.ts';
import {
  conteoLegislativo,
  ordenamientoAfectado,
  comisionDe,
  diasSinMovimiento,
  temasUnificados,
  esLegislaturaVigente,
} from './legislacion-meta.ts';
import { calcularRelacionados } from './relacionados.ts';
import { esCasoPI, esIniciativaPI, esAnuncioPI } from './ia-pi-dossier.ts';
import {
  sanitizarCeldaCsv,
  escaparXml,
  normalizarFilaAnuncio,
  normalizarFilaIniciativa,
  normalizarFilaCaso,
} from './export-utils.ts';

// ── Propuesta 1: esUrlOficial (solo hostname) y evaluarPlazo ────────────────
test('esUrlOficial valida solo hostname y rechaza prensa con slugs oficiales en la ruta', () => {
  assert.equal(esUrlOficial('https://gaceta.diputados.gob.mx/PDF/66/2026/abr/123.pdf'), true);
  assert.equal(esUrlOficial('https://sjf2.scjn.gob.mx/detalle/tesis/2031640'), true);
  assert.equal(esUrlOficial('https://www.te.gob.mx/sentenciasHTML/convertir/expediente/SUP-REP-1/2025'), true);
  assert.equal(esUrlOficial('https://www.eluniversal.com.mx/nacion/diputados-discuten-ia/'), false);
  assert.equal(esUrlOficial('https://animalpolitico.com/politica/scjn-fallo-inteligencia-artificial'), false);
  assert.equal(esUrlOficial('https://elpais.com/mexico/senado-ley-ia-2026.html'), false);
  assert.equal(esUrlOficial('nota-sin-esquema'), false);
});

test('nivelConfianza clasifica correctamente oficial vs documentada vs sin_fuente', () => {
  assert.equal(
    nivelConfianza({ fuentes: [{ url: 'https://www.eluniversal.com.mx/nacion/scjn-ia' }] }),
    'documentada',
  );
  assert.equal(
    nivelConfianza({ fuentes: [{ url: 'https://www.scjn.gob.mx/comunicados/123' }] }),
    'oficial',
  );
  assert.equal(nivelConfianza({ fuentes: [] }), 'sin_verificar');
});

test('evaluarPlazo reconcilia eventos_timeline y suprime sinVerificar en estatus cerrados', () => {
  const hoy = new Date('2026-12-18T12:00:00Z');
  const ts = (iso) => ({ _seconds: Math.floor(new Date(iso).getTime() / 1000) });

  // Estatus cerrado (concluido) con plazo pasado no marca sinVerificar
  const concluido = evaluarPlazo(
    { status: 'concluido', fechaPrometida: ts('2026-06-01'), actualizaciones: [] },
    hoy,
  );
  assert.equal(concluido.sinVerificar, false);

  // Evento posterior en eventos_timeline apaga sinVerificar
  const conTimeline = evaluarPlazo(
    { status: 'en_desarrollo', fechaPrometida: ts('2026-06-01'), actualizaciones: [] },
    hoy,
    [{ fecha: ts('2026-09-10') }],
  );
  assert.equal(conTimeline.vencido, true);
  assert.equal(conTimeline.sinVerificar, false);
});

// ── Propuesta 2: Casos judiciales, SJF y overlays editoriales ───────────────
test('urlSjfTesis y citaJuridicaCaso construyen referencias jurídicas verificables', () => {
  assert.equal(urlSjfTesis('2031640'), 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640');
  assert.equal(urlSjfTesis('sin-registro'), null);

  const cita = citaJuridicaCaso({
    id: 'test-1',
    nombre: 'Caso prueba IA',
    expedienteActual: 'Amparo 123/2026',
    tribunalActual: 'SCJN',
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_jurisdiccionales',
    resumen: 'Resumen',
    elementoIA: 'IA',
    criterio: {
      tiene: true,
      tipo: 'jurisprudencia',
      clave: 'II.2o.C. J/2 K (12a.)',
      registro: '2031640',
      epoca: 'Duodécima Época',
      instanciaEmisora: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
      materia: 'Común',
      rubro: 'INTELIGENCIA ARTIFICIAL EN FUNCIONES AUXILIARES.',
      texto: 'Texto',
      reglasPrincipales: [],
      alcance: 'Obligatorio',
      relevancia: 'Alta',
      casosAplicables: '',
      implicaciones: '',
    },
  });
  assert.match(cita, /2031640/);
  assert.match(cita, /II\.2o\.C\. J\/2 K/);
});

test('enriquecerCasoEditorial inyecta jurisprudencias de 2o Circuito y criterios TEPJF', () => {
  const c1 = enriquecerCasoEditorial({ id: 'O14s7nZyZPz0Ux0HC2XV', nombre: 'Jurisprudencia garantías IA' });
  assert.ok(criteriosDelCaso(c1).some((c) => c.registro === '2031640' && c.tipo === 'jurisprudencia'));

  const c2 = enriquecerCasoEditorial({ id: 'YYM004raeDDyy4eCxuHG', nombre: 'Uso ético IA' });
  assert.ok(criteriosDelCaso(c2).some((c) => c.registro === '2031639' && c.tipo === 'jurisprudencia'));

  const c3 = enriquecerCasoEditorial({
    id: 'D0YWuWHjUKj45sISuZmW',
    nombre: 'Tesis aislada previa',
    criterio: { tiene: true, tipo: 'tesis_aislada', registro: '2031234', rubro: 'IA' },
  });
  assert.ok(c3.criterio?.sustituidaPor?.nota);

  const tepjfConCriterio = casosEditoriales.filter(
    (c) => /TEPJF|Tribunal Electoral/i.test(c.tribunalActual) && criteriosDelCaso(c).length > 0,
  );
  assert.ok(tepjfConCriterio.length >= 4);
});

// ── Propuesta 4: Inteligencia legislativa ───────────────────────────────────
test('conteoLegislativo cumple integridad de suma OIA-001', () => {
  const sample = [
    { status: 'en_comisiones' },
    { status: 'turnada' },
    { status: 'aprobada' },
    { status: 'publicada' },
    { status: 'desechada_termino' },
    { status: 'rechazada' },
    { status: 'sin_turno_confirmado' },
  ];
  const c = conteoLegislativo(sample);
  assert.equal(c.total, sample.length);
  assert.equal(c.activas + c.aprobadas + c.desechadas, c.total);
  assert.equal(c.aprobadas, 2);
  assert.equal(c.desechadas, 2);
  assert.equal(c.activas, 3);
});

test('ordenamientoAfectado, comisionDe, diasSinMovimiento y temasUnificados operan de forma determinista', () => {
  const ini = {
    titulo: 'Reforma a la Ley Federal del Derecho de Autor sobre doblaje y clonación de voz con IA',
    descripcion: 'Turnada a la Comisión de Cultura y Cinematografía para dictamen.',
    tipo: 'reforma_derechos_autor',
    status: 'en_comisiones',
    legislatura: 'LXVI',
    fecha: '2026-01-15',
    tematicas: ['deepfakes'],
  };
  assert.equal(ordenamientoAfectado(ini).clave, 'lfda_pi');
  assert.match(comisionDe(ini) || '', /Cultura y Cinematograf/i);
  assert.equal(esLegislaturaVigente(ini.legislatura), true);
  assert.equal(esLegislaturaVigente('LXV'), false);

  const temas = temasUnificados(ini);
  assert.ok(temas.includes('propiedad_intelectual'));
  assert.ok(temas.includes('deepfakes_violencia'));

  const rezago = diasSinMovimiento(ini, new Date('2026-12-18T00:00:00Z'));
  assert.ok(rezago.dias > 300);
  assert.equal(rezago.estancada, true);
});

// ── Propuesta 5 & 7: Vínculos cruzados y Dossier IA-PI ──────────────────────
test('calcularRelacionados cruza expedientes entre poderes sin incluirse a sí mismo', () => {
  const rels = calcularRelacionados(
    {
      id: 'caso-avatar',
      pilar: 'caso',
      titulo: 'Avatar Virtual — Registro de obra con IA ante INDAUTOR',
      tribunal: 'SCJN',
      temas: ['propiedad_intelectual'],
    },
    {
      anuncios: [
        { id: 'anu-impi', titulo: 'Marcanet 2.0 con IA del IMPI', dependencia: 'IMPI', status: 'operando' },
      ],
      iniciativas: [
        { id: 'ini-lfda', titulo: 'Reforma a la LFDA sobre derechos de autor e IA', proponente: 'Dip. X', status: 'en_comisiones', tipo: 'reforma_derechos_autor' },
      ],
      casos: [
        { id: 'caso-avatar', nombre: 'Avatar Virtual', tribunalActual: 'SCJN', estado: 'resuelto', temaIA: 'propiedad_intelectual' },
        { id: 'caso-rompe', nombre: 'Rompehielos INDAUTOR', tribunalActual: 'TFJA', estado: 'en_proceso', temaIA: 'propiedad_intelectual' },
      ],
    },
  );
  assert.equal(rels.some((r) => r.id === 'caso-avatar'), false);
  assert.equal(rels.some((r) => r.id === 'ini-lfda' && r.pilar === 'iniciativa'), true);
  assert.equal(rels.some((r) => r.id === 'anu-impi' && r.pilar === 'anuncio'), true);
});

test('clasificadores del dossier IA-PI detectan casos, iniciativas y anuncios de PI', () => {
  assert.equal(esCasoPI({ temaIA: 'propiedad_intelectual', nombre: 'Avatar Virtual' }), true);
  assert.equal(esCasoPI({ temaIA: 'electoral', nombre: 'Propaganda electoral con IA' }), false);
  assert.equal(esIniciativaPI({ titulo: 'Reforma a la LFDA sobre actores de doblaje e IA' }), true);
  assert.equal(esAnuncioPI({ titulo: 'Marcanet 2.0', dependencia: 'IMPI' }), true);
  assert.equal(esAnuncioPI({ titulo: 'Centro de Datos Coatlicue', dependencia: 'ATDT' }), false);
});

// ── Propuesta 8: Exportación CSV/JSON segura y XML escape ───────────────────
test('sanitizarCeldaCsv neutraliza inyección de fórmulas y escapa comillas/comas', () => {
  assert.equal(sanitizarCeldaCsv('=CMD()'), "'=CMD()");
  assert.equal(sanitizarCeldaCsv('+1+1'), "'+1+1");
  assert.equal(sanitizarCeldaCsv('-2+3'), "'-2+3");
  assert.equal(sanitizarCeldaCsv('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(sanitizarCeldaCsv('Hola, "mundo"'), '"Hola, ""mundo"""');
  assert.equal(sanitizarCeldaCsv(['a', 'b']), '"a; b"');
});

test('escaparXml escapa entidades reservadas para RSS 2.0', () => {
  assert.equal(escaparXml('Ley & <IA> "2026" \'MX\''), 'Ley &amp; &lt;IA&gt; &quot;2026&quot; &apos;MX&apos;');
});

test('normalizadores de exportación generan campos enriquecidos y permalink', () => {
  const a = normalizarFilaAnuncio({
    id: 'a1',
    folio: 'ANU-2026-001',
    titulo: 'Plataforma IA',
    dependencia: 'ATDT',
    status: 'operando',
    fuentes: [{ url: 'https://www.gob.mx/atdt/1' }],
  });
  assert.equal(a.fuentePrincipal, 'https://www.gob.mx/atdt/1');
  assert.equal(a.nivelConfianza, 'oficial');
  assert.equal(a.permalink, 'https://www.observatorio-ia-mexico.com/anuncio/a1');

  const i = normalizarFilaIniciativa({
    id: 'i1',
    titulo: 'Reforma a la LFDA sobre IA',
    status: 'en_comisiones',
    camara: 'senadores',
    urlGaceta: 'https://www.senado.gob.mx/66/gaceta/1',
  });
  assert.equal(i.ordenamiento, 'Derecho de Autor / Propiedad Industrial');
  assert.equal(i.nivelConfianza, 'oficial');
  assert.equal('estatus' in i, false);

  const c = normalizarFilaCaso({
    id: 'c1',
    nombre: 'Caso IA',
    tribunalActual: 'SCJN',
    estado: 'resuelto',
    documentos: [{ url: 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640' }],
    criterio: { tiene: true, tipo: 'jurisprudencia', registro: '2031640', rubro: 'R' },
  });
  assert.equal(c.tieneCriterio, true);
  assert.deepEqual(c.registrosSJF, ['2031640']);
  assert.equal(c.urlDocumentoPrincipal, 'https://sjf2.scjn.gob.mx/detalle/tesis/2031640');
});
