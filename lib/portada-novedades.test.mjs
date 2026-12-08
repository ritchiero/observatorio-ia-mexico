import test from 'node:test';
import assert from 'node:assert/strict';
import { selectEntries } from '../app/(portada)/novedades-data.ts';

const old = '2026-10-27T12:00:00Z';
const newer = '2026-12-04T09:00:00Z';
const latest = '2026-12-07T09:00:00Z';
const valid = { id: 'i', titulo: 'Ejemplo legislativo', fecha: old, fuentes: [{ url: 'https://sil.gobernacion.gob.mx/' }] };

test('publications and reviews stay separate; display the initiative date', () => {
  const [result] = selectEntries([
    { id: 'scan', tipo: 'agente_ejecutado', fecha: latest, iniciativaId: 'i' },
    { id: 'published', tipo: 'nueva_iniciativa', fecha: newer, iniciativaId: 'i' },
  ], { legislacion: [valid], anuncio: [], 'casos-ia': [] });
  assert.equal(result.fecha, old);
  assert.equal(result.registroNuevo, newer);
  assert.equal(result.actualizacion, false);
});

test('malformed activity and URLs do not create or break a headline', () => {
  const [result] = selectEntries([], {
    legislacion: [
      null,
      { ...valid, id: 'script', fuentes: [{ url: 'javascript:alert(1)' }] },
      { ...valid, id: 'no-date', fecha: 'sin fecha' },
      { ...valid, createdAt: newer },
    ],
    anuncio: undefined,
    'casos-ia': [],
  });
  assert.equal(result.registro.id, 'i');
  assert.equal(result.registroNuevo, newer);
});

test('an update is deduplicated and shows the date it was recorded', () => {
  const entries = selectEntries([
    { id: 'change', tipo: 'actualizacion', fecha: latest, anuncioId: 'a' },
    { id: 'initial', tipo: 'nuevo_anuncio', fecha: newer, anuncioId: 'a' },
  ], { legislacion: [], anuncio: [{ ...valid, id: 'a', fechaAnuncio: old }], 'casos-ia': [] });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].fecha, latest);
  assert.equal(entries[0].actualizacion, true);
});
