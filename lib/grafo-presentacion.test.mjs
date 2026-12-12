import test from 'node:test';
import assert from 'node:assert/strict';
import { fechasCasoGrafo, contarRegistrosVisibles, chocaEtiqueta } from './grafo-presentacion.ts';
import { casosEditoriales } from '../data/casos-ia-editoriales.ts';

test('editorial references, case movements and catalog publication stay distinct', () => {
  const c = casosEditoriales.find(c => c.id === 'ad-558-2026-rompehielos');
  assert.deepEqual(fechasCasoGrafo(c), {
    referencia:'2026-10-20', movimiento:'2026-10-20', registro:'2026-12-11', novedad:'2026-12-11',
  });
  assert.equal(fechasCasoGrafo({ fechaReferencia:'2026-02-31', fechaCreacion:'2026-01-09T00:00:00Z' }).referencia, '2026-01-09');
  assert.equal(fechasCasoGrafo({ fechaReferencia:'2026-03-21' }).registro, '');
});
test('map counts reflect filters and exclude connector and laboratory nodes', () => {
  const items = [{id:'a:1', type:'anuncio'}, {id:'a:2', type:'anuncio'}, {id:'j:1', type:'caso'}, {id:'lab:1', type:'caso'}, {id:'t:1', type:'tema'}];
  assert.deepEqual(contarRegistrosVisibles(items, new Set(['a:1','lab:1','t:1'])), {anuncio:1,iniciativa:0,caso:0});
  assert.deepEqual(contarRegistrosVisibles(items, new Set(items.map(n=>n.id))), {anuncio:2,iniciativa:0,caso:1});
});
test('canvas label boxes avoid overlap including padding and separate touching edges', () => {
  const a = {left:5,right:15,top:5,bottom:15};
  assert.equal(chocaEtiqueta(a,{left:12,right:20,top:10,bottom:20}),true);
  assert.equal(chocaEtiqueta(a,{left:15,right:25,top:5,bottom:15}),false);
});
