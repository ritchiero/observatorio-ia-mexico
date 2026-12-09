import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { anuncioContexto, anuncioPhoto, coberturaFotografica } from './anuncio-visual.ts';

test('curated photos pin the place/person/company and remain stable in either locale', () => {
  const cases = [
    ['qXE6CKHfxnfQxYoI5zLi', 'reunión', 'nanshan'],
    ['jZJp5kvsvuePsPb5kZpB', 'health and medical imaging', 'brockman'],
    ['UznqCGi3V8SIATDWRwKl', 'centro de datos', 'weg'],
    ['imss-bienestar-equipos-imagen-ia-2026-11-11', 'cita', 'diagnostico'],
    ['jB1tJLdWkVcbuuKrDNYk', 'research', 'cicese'],
    ['different', 'Nueva investigación sobre datos personales', 'privacidad2'],
    ['different', 'New training program', 'aula'],
    ['future', '', 'senado', 'Senado de la República'],
  ];
  for (const [id, title, key, institution] of cases) {
    const photo = anuncioContexto(id, title, institution);
    assert.equal(photo.src, `/anuncios/fotos/${key}.webp`);
    assert.ok(photo.author && photo.titleEs && photo.titleEn);
  }
  assert.equal(anuncioContexto('constructor', ''), undefined);
  assert.ok(coberturaFotografica.qXE6CKHfxnfQxYoI5zLi.startsWith('https://'));
});

test('every reviewed fallback is a credited local WebP photo with a source and license', () => {
  const index = JSON.parse(readFileSync(new URL('../data/anuncio-foto-contexto.json', import.meta.url), 'utf8'));
  for (const [id, key] of Object.entries(index)) {
    const photo = anuncioContexto(id, '');
    assert.equal(photo?.src, `/anuncios/fotos/${key}.webp`, id);
    assert.match(photo.source, /^https:\/\/commons\.wikimedia\.org\//);
    assert.ok(photo.licenseUrl?.startsWith('https://creativecommons.org/') || photo.license === 'Public domain');
    const bytes = readFileSync(new URL('../public' + photo.src, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});

test('documentary images can use local paths or HTTPS, not unsafe URLs', () => {
  for (const value of ['', null, 'javascript:alert(1)', 'data:image/svg+xml,', '//images.test/a', '/\t/images.test/a', '/\\images.test/a', 'http://images.test/a', 'https://user:pass@images.test/a']) {
    assert.equal(anuncioPhoto(value), undefined);
  }
  assert.equal(anuncioPhoto('/assets/imagen.webp'), '/assets/imagen.webp');
  assert.equal(anuncioPhoto('https://images.test/a'), 'https://images.test/a');
});

test('skip the reviewed publisher logo without blocking a later valid archive image', () => {
  const id = '6mkzdm2XyTNSVkz5XzZR';
  const url = 'https://storage.googleapis.com/observatorio-ia-mexico.firebasestorage.app/anuncios/' + id;
  assert.equal(anuncioPhoto(url + '/cached-c9a57cff247009ba.png', id), undefined);
  assert.equal(anuncioPhoto(url + '/updated-event-photo.jpg', id), url + '/updated-event-photo.jpg');
});
