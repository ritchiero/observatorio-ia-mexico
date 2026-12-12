import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buscarMapa, hrefFichaGrafo, urlFuenteGrafo } from './grafo-busqueda-local.ts';

const nodos = [
  { id: 't:deepfakes', label: 'Deepfakes', type: 'tema' },
  { id: 'j:1', label: 'Amparo por omisión legislativa frente a los deepfakes', type: 'caso', fecha: '2026-12-10' },
  { id: 'i:2', label: 'Reforma contra la violencia digital', type: 'iniciativa' },
  { id: 'j:3', label: 'Criterio electoral', type: 'caso', desc: 'Ejemplos de deepfakes' },
  { id: 'a:4', label: 'Centro de datos', type: 'anuncio', communityLabel: 'Deepfakes' },
];
const vecinos = new Map([['t:deepfakes', new Set(['j:1', 'i:2'])]]);
const ids = entries => entries.map(n => n.id);

test('prioritizes exact and headline matches, then one-hop records, before descriptions', () => {
  const result = buscarMapa(nodos, vecinos, '  DÉEPFAKES! ', () => true);
  assert.deepEqual(ids(result.resultados), ['t:deepfakes', 'j:1', 'i:2', 'j:3']);
  assert.deepEqual(result.directos, ['t:deepfakes', 'j:1']);
  assert.equal(result.ocultos, 0);
});

test('recognizes a complete record title ahead of similar titles', () => {
  const records = [...nodos, { id: 'i:5', label: 'Proyecto: Reforma contra la violencia digital', type: 'iniciativa' }];
  const result = buscarMapa(records, vecinos, 'Reforma contra la violencia digital', () => true);
  assert.deepEqual(ids(result.resultados), ['i:2', 'i:5']);
});

test('distinguishes filtered-out matches from genuinely absent matches', () => {
  const filtered = buscarMapa(nodos, vecinos, 'deepfakes', n => n.type === 'anuncio');
  assert.equal(filtered.ocultos, 4);
  assert.deepEqual(filtered.resultados, []);
  assert.equal(buscarMapa(nodos, vecinos, 'xyz-8812', () => true).ocultos, 0);
  const partiallyFiltered = buscarMapa(nodos, vecinos, 'deepfakes', n => n.id === 'i:2');
  assert.deepEqual(ids(partiallyFiltered.resultados), ['i:2']);
  assert.equal(partiallyFiltered.ocultos, 3);
});

test('only local detail URLs are localized; sources are public HTTP(S) links', () => {
  assert.equal(hrefFichaGrafo('/legislacion/id-123', 'en'), '/en/legislacion/id-123');
  assert.equal(hrefFichaGrafo('/en/legislacion/id-123', 'en'), '/en/legislacion/id-123');
  assert.equal(hrefFichaGrafo('https://example.com/source', 'en'), 'https://example.com/source');
  assert.equal(urlFuenteGrafo('  https://senado.gob.mx/registro  '), 'https://senado.gob.mx/registro');
  assert.equal(urlFuenteGrafo('javascript:alert(1)'), undefined);
  assert.equal(urlFuenteGrafo('https://foo:bar@senado.gob.mx/'), undefined);
});
