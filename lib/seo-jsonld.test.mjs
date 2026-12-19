import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import {
  construirJsonLdCaso,
  construirJsonLdIniciativa,
  serializarJsonLd,
} from './seo-jsonld.ts';

const root = path.resolve(import.meta.dirname, '..');

async function readJson(relPath) {
  return JSON.parse(await readFile(path.join(root, relPath), 'utf8'));
}

test('JSON-LD de J/2 K (O14s7nZyZPz0Ux0HC2XV) corrige cruce 2031639→2031640 y fecha 2025-01-01→2026-01-09 en ES y EN', async () => {
  const enCasos = await readJson('data/i18n/en/casos.json');
  const docCrudoObsoleto = {
    id: 'O14s7nZyZPz0Ux0HC2XV',
    nombre: 'Jurisprudencia II.2o.C. J/2 K (12a.) — Inteligencia artificial aplicada en procesos jurisdiccionales (Duodécima Época, enero 2026)',
    expedienteActual: 'Tesis de jurisprudencia II.2o.C. J/2 K (12a.), registro digital 2031639 (y tesis relacionada, registro digital 2031640)',
    tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_jurisdiccionales',
    resumen: 'Registro crudo desactualizado.',
    fechaIngreso: '2025-01-01',
  };

  const ldEs = construirJsonLdCaso(docCrudoObsoleto, 'O14s7nZyZPz0Ux0HC2XV', 'es');
  assert.equal(ldEs['@type'], 'Article');
  assert.equal(ldEs.inLanguage, 'es-MX');
  assert.equal(ldEs.url, 'https://www.observatorio-ia-mexico.com/casos-ia/O14s7nZyZPz0Ux0HC2XV');
  assert.match(String(ldEs.headline), /J\/2 K.*2031640/);
  assert.match(String(ldEs.identifier), /2031640/);
  assert.doesNotMatch(String(ldEs.identifier), /2031639/);
  assert.equal(ldEs.datePublished, '2026-01-09');
  assert.equal(ldEs.author.name, 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito');

  const ldEn = construirJsonLdCaso(
    docCrudoObsoleto,
    'O14s7nZyZPz0Ux0HC2XV',
    'en',
    enCasos.O14s7nZyZPz0Ux0HC2XV,
  );
  assert.equal(ldEn['@type'], 'Article');
  assert.equal(ldEn.inLanguage, 'en-US');
  assert.equal(ldEn.url, 'https://www.observatorio-ia-mexico.com/en/casos-ia/O14s7nZyZPz0Ux0HC2XV');
  assert.match(String(ldEn.headline), /2031640/);
  assert.match(String(ldEn.identifier), /2031640/);
  assert.doesNotMatch(String(ldEn.identifier), /2031639/);
  assert.equal(ldEn.datePublished, '2026-01-09');
});

test('JSON-LD de J/1 K (YYM004raeDDyy4eCxuHG) emite fechaPublicacion SJF 2026-01-09 y órgano judicial correcto', async () => {
  const enCasos = await readJson('data/i18n/en/casos.json');
  const docCrudoJ1 = {
    id: 'YYM004raeDDyy4eCxuHG',
    nombre: 'Jurisprudencia: IA para calcular garantías en amparo (II.2o.C. J/1 K)',
    expedienteActual: 'Jurisprudencia II.2o.C. J/1 K (12a.), reg. 2031639',
    tribunalActual: 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito',
    estado: 'resuelto',
    materia: 'amparo',
    temaIA: 'herramientas_judiciales',
    resumen: 'Jurisprudencia por reiteración del Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito (Edomex).',
    fechaIngreso: '2025-01-01',
    fechaResolucion: '2025-11-19',
  };

  const ldEs = construirJsonLdCaso(docCrudoJ1, 'YYM004raeDDyy4eCxuHG', 'es');
  assert.equal(ldEs.datePublished, '2026-01-09');
  assert.match(String(ldEs.identifier), /2031639/);
  assert.equal(ldEs.author.name, 'Segundo Tribunal Colegiado en Materia Civil del Segundo Circuito');

  const ldEn = construirJsonLdCaso(
    docCrudoJ1,
    'YYM004raeDDyy4eCxuHG',
    'en',
    enCasos.YYM004raeDDyy4eCxuHG,
  );
  assert.equal(ldEn.datePublished, '2026-01-09');
  assert.equal(ldEn.inLanguage, 'en-US');
  assert.equal(ldEn.url, 'https://www.observatorio-ia-mexico.com/en/casos-ia/YYM004raeDDyy4eCxuHG');
});

test('JSON-LD de sil-senado-5233098 corrige estatus sin_turno_confirmado→turnada y descripción obsoleta en ES y EN', async () => {
  const enIniciativas = await readJson('data/i18n/en/iniciativas.json');
  const docCrudoObsoleto = {
    id: 'sil-senado-5233098',
    titulo: 'Que expide la Ley General para Regular y Fomentar el Uso de la Inteligencia Artificial en México',
    descripcion: 'Proyecto publicado en la Gaceta del Senado núm. 165643 el 10 de diciembre de 2026. El SIL registró que no se abordó en esa sesión. No se ha verificado un turno posterior ni una aprobación.',
    status: 'sin_turno_confirmado',
    estatus: 'sin_turno_confirmado',
    camara: 'Cámara de Senadores',
    proponente: 'Comisión de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México',
    fecha: '2026-12-10T12:00:00.000Z',
    urlGaceta: 'https://www.senado.gob.mx/66/gaceta_del_senado/documento/165643',
  };

  const ldEs = construirJsonLdIniciativa(docCrudoObsoleto, 'sil-senado-5233098', 'es');
  assert.ok(ldEs);
  assert.equal(ldEs['@type'], 'Legislation');
  assert.equal(ldEs.creativeWorkStatus, 'turnada');
  assert.equal(ldEs.legislationType, 'Proposed');
  assert.equal(ldEs.legislationLegalForce, undefined);
  assert.equal(ldEs.legislationJurisdiction, 'México');
  assert.equal(ldEs.inLanguage, 'es-MX');
  assert.equal(ldEs.sponsor['@type'], 'Organization');
  assert.doesNotMatch(String(ldEs.description), /sin turno confirmado|posterior ni una aprobaci/i);
  assert.match(String(ldEs.description), /Comisiones Unidas/i);

  const ldEn = construirJsonLdIniciativa(
    docCrudoObsoleto,
    'sil-senado-5233098',
    'en',
    enIniciativas['sil-senado-5233098'],
  );
  assert.ok(ldEn);
  assert.equal(ldEn.creativeWorkStatus, 'turnada');
  assert.equal(ldEn.legislationJurisdiction, 'Mexico');
  assert.equal(ldEn.inLanguage, 'en-US');
  assert.equal(ldEn.sponsor['@type'], 'Organization');
  assert.equal(ldEn.mainEntityOfPage, 'https://www.observatorio-ia-mexico.com/en/legislacion/sil-senado-5233098');
  assert.match(String(ldEn.description), /Joint Committees/i);
});

test('JSON-LD de iniciativa estatal publicada refleja Enacted, InForce y jurisdicción estatal en ES y EN', () => {
  const leyEstatal = {
    id: 'iniciativa-85',
    titulo: 'Reforma al Código Penal de Sinaloa en materia de suplantación digital con IA',
    descripcion: 'Decreto publicado en el Periódico Oficial del Estado de Sinaloa.',
    status: 'publicada',
    estatus: 'publicada',
    camara: 'Congreso del Estado de Sinaloa',
    entidadFederativa: 'Sinaloa',
    proponente: 'Dip. María Teresa Guerra Ochoa',
    fecha: '2024-06-15T12:00:00.000Z',
  };

  const ldEs = construirJsonLdIniciativa(leyEstatal, 'iniciativa-85', 'es');
  assert.ok(ldEs);
  assert.equal(ldEs.legislationType, 'Enacted');
  assert.equal(ldEs.legislationLegalForce, 'InForce');
  assert.equal(ldEs.legislationJurisdiction, 'Sinaloa, México');
  assert.equal(ldEs.sponsor['@type'], 'Person');

  const ldEn = construirJsonLdIniciativa(leyEstatal, 'iniciativa-85', 'en', {
    titulo: 'Amendment to the Sinaloa Criminal Code on AI digital impersonation',
    descripcion: 'Decree published in the Official Gazette of Sinaloa.',
  });
  assert.ok(ldEn);
  assert.equal(ldEn.legislationType, 'Enacted');
  assert.equal(ldEn.legislationLegalForce, 'InForce');
  assert.equal(ldEn.legislationJurisdiction, 'Sinaloa, Mexico');
  assert.equal(ldEn.sponsor['@type'], 'Person');
});

test('serializarJsonLd escapa etiquetas de cierre </script> sin alterar el JSON parseable', () => {
  const raw = serializarJsonLd({ name: 'Prueba </script><script>alert(1)</script>' });
  assert.doesNotMatch(raw, /<\/script>/i);
  assert.match(raw, /\\u003c\/script>/);
  assert.deepEqual(JSON.parse(raw), { name: 'Prueba </script><script>alert(1)</script>' });
});

test('los cuatro layouts de detalle leen con obtener*Seo (sin revalidate: 3600) y emiten JSON-LD', async () => {
  const layouts = [
    'app/casos-ia/[id]/layout.tsx',
    'app/en/casos-ia/[id]/layout.tsx',
    'app/legislacion/[id]/layout.tsx',
    'app/en/legislacion/[id]/layout.tsx',
  ];
  for (const rel of layouts) {
    const src = await readFile(path.join(root, rel), 'utf8');
    assert.doesNotMatch(src, /revalidate:\s*3600/, `${rel} no debe cachear self-fetch por 3600s`);
    assert.doesNotMatch(src, /fetch\(/, `${rel} debe delegar lectura a lib/seo-records`);
    assert.match(src, /application\/ld\+json/, `${rel} debe emitir script JSON-LD`);
    assert.match(src, /serializarJsonLd/, `${rel} debe serializar JSON-LD con serializarJsonLd`);
  }
});
