import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { archivoArt, hemerotecaEditorialArt, hemerotecaCoverageArt } from './hemeroteca-art.ts';

test('published Hemeroteca illustrations are one-to-one and contain distinct image bytes', () => {
  const files = [...Object.values(hemerotecaEditorialArt), ...Object.values(hemerotecaCoverageArt)];
  assert.ok(files.length >= 163);
  assert.equal(new Set(files).size, files.length);
  const hashes = files.map(name =>
    createHash('sha256').update(readFileSync(new URL(`../public/hemeroteca-art/${name}.webp`, import.meta.url))).digest('hex'),
  );
  assert.equal(new Set(hashes).size, files.length);
});

test('the same record keeps its illustration in Spanish and English', () => {
  const slug = 'uso-de-ia-ante-el-tribunal-federal-de-conciliacion-y-arbitraje';
  assert.equal(archivoArt({ slug, titulo: 'Conciliación y arbitraje' }), '/hemeroteca-art/arbitration.webp');
  assert.equal(archivoArt({ slug, titulo: 'Federal Conciliation and Arbitration Court' }), '/hemeroteca-art/arbitration.webp');
});

test('source art survives the transition to an analyzed record', () => {
  const id = '2Xa3OYcgfr7BESroMkQr';
  const source = archivoArt({ id, slug: `documento-${id}`, titulo: 'Sistema Nacional Anticorrupción' });
  assert.ok(source);
  assert.equal(archivoArt({ id, slug: 'newly-analyzed-record', titulo: 'National Anti-Corruption System' }), source);
});

test('a new arrival never borrows another record’s illustration', () => {
  assert.equal(archivoArt({ id: 'unknown-new-id', slug: 'documento-unknown-new-id', titulo: 'Inteligencia artificial' }), '');
});
