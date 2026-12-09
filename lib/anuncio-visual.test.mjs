import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { anuncioIllustration, anuncioPhoto } from './anuncio-visual.ts';

test('curated, translated, topic-specific and missing titles resolve to local artwork', () => {
  const cases = [
    ['qXE6CKHfxnfQxYoI5zLi', 'reunión', 'robotica'],
    ['jZJp5kvsvuePsPb5kZpB', 'health and medical imaging', 'salud-digital'],
    ['different', 'Nueva investigación sobre datos personales', 'privacidad'],
    ['different', 'New training program', 'educacion'],
    ['constructor', '', 'instituciones'],
    ['future', '', 'legislacion', 'Senado de la República'],
  ];
  for (const [id, title, cover, institution] of cases) {
    const url = anuncioIllustration(id, title, institution);
    assert.equal(url, `/anuncios/editorial/${cover}.svg`);
    assert.ok(existsSync(new URL('../public' + url, import.meta.url)));
  }
});

test('documentary images can use local paths or HTTPS, not unsafe URLs', () => {
  for (const value of ['', null, 'javascript:alert(1)', 'data:image/svg+xml,', '//images.test/a', '/\t/images.test/a', '/\\images.test/a', 'http://images.test/a', 'https://user:pass@images.test/a']) {
    assert.equal(anuncioPhoto(value), undefined);
  }
  assert.equal(anuncioPhoto('/assets/imagen.webp'), '/assets/imagen.webp');
  assert.equal(anuncioPhoto('https://images.test/a'), 'https://images.test/a');
});
