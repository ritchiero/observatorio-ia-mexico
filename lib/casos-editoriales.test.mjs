import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { agregarCasosEditoriales, casosEditoriales } from '../data/casos-ia-editoriales.ts';
import { precedentArt } from './precedent-art.ts';

test('editorial cases have unique stable ids, artwork and official documentation', () => {
  assert.equal(casosEditoriales.length,5);
  const arts=new Set();
  const en=JSON.parse(readFileSync(new URL('../data/i18n/en/casos.json',import.meta.url),'utf8'));
  assert.equal(new Set(casosEditoriales.map(c=>c.id)).size,5);
  for(const caso of casosEditoriales){
    const art=precedentArt(caso.id);
    assert.notEqual(art,'archive');
    assert.ok(existsSync(new URL('../public/precedentes/'+art+'.webp',import.meta.url)));
    arts.add(art);
    assert.ok(caso.documentos.some(d=>/^https:\/\/www\.(scjn|te)\.gob\.mx\//.test(d.url)));
    assert.ok(en[caso.id].nombre && en[caso.id].resumen);
  }
  assert.equal(arts.size,5);
});

test('the same docket is counted once but a numeric docket in another court is independent', () => {
  const [a,b] = casosEditoriales;
  const canonical={...b,id:'different-canonical-id',expedienteActual:'SX-JG-0200/2025'};
  assert.equal(agregarCasosEditoriales([canonical]).length,5);
  assert.ok(!agregarCasosEditoriales([canonical]).some(c=>c.id===b.id));
  assert.equal(agregarCasosEditoriales([{...a,id:'another-court',tribunalActual:'Tribunal diferente'}]).length,6);
  assert.equal(agregarCasosEditoriales([{...a,id:'same-court-different-id'}]).length,5);
});

test('two theses stay in a single case and the electoral citation record does not attribute AI use', () => {
  assert.deepEqual(casosEditoriales[0].criterios.map(c=>c.registro),['2033106','2033107']);
  assert.ok(casosEditoriales[0].criterios.every(c=>c.tipo==='tesis_aislada'));
  assert.match(casosEditoriales[1].elementoIA,/No estableció que el partido hubiera usado IA/);
});
