import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { archivoArt, hemerotecaEditorialArt } from './hemeroteca-art.ts';

test('published Hemeroteca illustrations are one-to-one and contain distinct image bytes', () => {
  const files = Object.values(hemerotecaEditorialArt);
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
