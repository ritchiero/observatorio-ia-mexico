import test from 'node:test';
import assert from 'node:assert/strict';
import { anuncioReclasificado, gaceta165643, indexarAnuncios, indexarIniciativas, iniciativaDiciembre } from '../data/indice-editorial-16-dic.ts';
import { agregarCasosEditoriales, aliasCaso241, caso241 } from '../data/casos-ia-editoriales.ts';
import { bucketDe } from './estados.ts';

test('indexes the December Gazette as legislation exactly once and never as enacted law', () => {
  const original = { id: 'april-draft', titulo: iniciativaDiciembre.titulo };
  const first = indexarIniciativas([original]);
  assert.deepEqual(first.map(x => x.id), [iniciativaDiciembre.id, original.id]);
  assert.deepEqual(indexarIniciativas(first), first);
  assert.equal(bucketDe(iniciativaDiciembre.status), 'tramite');
  const official = { id: 'native', urlGaceta: gaceta165643, status: 'turnada' };
  assert.deepEqual(indexarIniciativas([original, official]), [original, official]);
});

test('corrects the specific announcement without overriding later evidence or other records', () => {
  const reclassified = { id: anuncioReclasificado, status: 'prometido' };
  const marcanet = { id: 'gVPwwqXwCwh8dsruE9Mq', status: 'prometido' };
  const other = { id: 'other', status: 'prometido' };
  assert.deepEqual(indexarAnuncios([reclassified, marcanet, other]), [{ ...marcanet, status: 'operando' }, other]);
  const later = { ...marcanet, status: 'concluido' };
  assert.deepEqual(indexarAnuncios([later]), [later]);
});

test('two automatically imported thesis IDs resolve to one case without losing either criterion', () => {
  const imported = aliasCaso241.map(id => ({ id, expedienteActual: 'Amparo directo 241/2025' }));
  const first = agregarCasosEditoriales(imported);
  assert.ok(first.every(c => !aliasCaso241.includes(c.id)));
  assert.equal(first.filter(c => c.expedienteActual === 'Amparo directo 241/2025').length, 1);
  assert.deepEqual(first.find(c => c.id === caso241).criterios.map(c => c.registro), ['2033106','2033107']);
  assert.deepEqual(agregarCasosEditoriales(first), first);
});
