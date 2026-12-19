import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { agregarCasosEditoriales, aplicarRevisionEditorial, casosEditoriales } from '../data/casos-ia-editoriales.ts';
import { precedentArt } from './precedent-art.ts';

test('editorial cases have unique stable ids, artwork and official documentation', () => {
  const editorialCount = casosEditoriales.length;
  const arts=new Set();
  const en=JSON.parse(readFileSync(new URL('../data/i18n/en/casos.json',import.meta.url),'utf8'));
  assert.equal(new Set(casosEditoriales.map(c=>c.id)).size,editorialCount);
  for(const caso of casosEditoriales){
    const art=precedentArt(caso.id);
    assert.notEqual(art,'archive');
    assert.ok(existsSync(new URL('../public/precedentes/'+art+'.webp',import.meta.url)));
    arts.add(art);
    assert.ok(caso.documentos.some(d=>/^https:\/\/www\.(scjn|te)\.gob\.mx\//.test(d.url)));
    assert.ok(en[caso.id].nombre && en[caso.id].resumen);
  }
  assert.equal(arts.size,editorialCount);
});

test('the same docket is counted once but a numeric docket in another court is independent', () => {
  const [a,b] = casosEditoriales;
  const canonical={...b,id:'different-canonical-id',expedienteActual:'SX-JG-0200/2025'};
  assert.equal(agregarCasosEditoriales([canonical]).length,casosEditoriales.length);
  assert.ok(!agregarCasosEditoriales([canonical]).some(c=>c.id===b.id));
  assert.equal(agregarCasosEditoriales([{...a,id:'another-court',tribunalActual:'Tribunal diferente'}]).length,casosEditoriales.length+1);
  assert.equal(agregarCasosEditoriales([{...a,id:'same-court-different-id'}]).length,casosEditoriales.length);
});

test('two theses stay in a single case and the electoral citation record does not attribute AI use', () => {
  assert.deepEqual(casosEditoriales[0].criterios.map(c=>c.registro),['2033106','2033107']);
  assert.ok(casosEditoriales[0].criterios.every(c=>c.tipo==='tesis_aislada'));
  assert.match(casosEditoriales[1].elementoIA,/No estableció que el partido hubiera usado IA/);
});

test('Rompehielos preserves two related pending dockets and separates documents from party commentary', () => {
  const cases = casosEditoriales.filter(c=>c.id.endsWith('-rompehielos'));
  assert.deepEqual(cases.map(c=>c.expedienteActual), ['Amparo directo 558/2026','Amparo directo 566/2026']);
  assert.deepEqual(cases.map(c=>c.trayectoria[0].expediente), ['1636/25-EPI-01-7','1637/25-EPI-01-10']);
  for (const [i,c] of cases.entries()) {
    assert.equal(c.estado,'en_proceso');
    assert.ok(!c.criterios && !c.criterio);
    assert.equal(c.trayectoria[1].estado,'en_proceso');
    assert.ok(c.fuentes[0].url.startsWith('https://aldoricardo.com/Legal-IA-Lab/'));
    assert.ok(c.fuentes.some(f=>f.url.endsWith(cases[1-i].id)));
    assert.ok(c.documentos.some(d=>d.tipo==='amparo' && d.url.endsWith('.pdf')));
    assert.match(c.hechos,/No hay evidencia de que el TFJA haya usado IA/);
  }
});

test('the weekly review updates the two existing cases without changing IDs, dates, or counts', () => {
  const base = { estado: 'en_proceso', fechaCreacion: '2026-11-19', documentos: [], trayectoria: [{}] };
  const zacatecas = { ...base, id: '0QUD4bRUHIALKV9FwGKI' };
  const ine = { ...base, id: 'sup-rap-214-2026', hechos: 'Hecho original.' };
  const catalog = agregarCasosEditoriales([zacatecas, ine]);
  assert.equal(catalog.length, casosEditoriales.length + 2);
  const z = catalog.find(c => c.id === zacatecas.id);
  assert.equal(z.estado, 'resuelto');
  assert.equal(z.fechaCreacion, base.fechaCreacion);
  assert.equal(z.trayectoria[0].fechaResolucion, '2025-04-22');
  assert.match(z.documentos[0].url, /firmado\.pdf$/);
  const i = catalog.find(c => c.id === ine.id);
  assert.equal(i.fechaCreacion, base.fechaCreacion);
  assert.match(i.hechos, /17 de diciembre de 2026/);
  assert.deepEqual(aplicarRevisionEditorial(i), i);
  assert.equal(aplicarRevisionEditorial(base), base);
});

test('Rompehielos records the procedural stay without calling attraction granted', () => {
  const cases = casosEditoriales.filter(c => c.id.endsWith('-rompehielos'));
  assert.equal(cases.length, 2);
  for (const c of cases) {
    assert.equal(c.estado, 'en_proceso');
    assert.match(c.resumen, /1449\/2026/);
    assert.match(c.resumen, /No se ha verificado que el Pleno/);
    assert.ok(c.documentos.some(d => d.url.endsWith('scjn-atraccion-1449-2026-admision-7dic2026.pdf')));
  }
});
