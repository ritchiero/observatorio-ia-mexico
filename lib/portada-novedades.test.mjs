import test from 'node:test';
import assert from 'node:assert/strict';
import { consolidatedRunState, selectEntries } from '../app/(portada)/novedades-data.ts';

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

test('a judicial record can use its registry date without implying a ruling date', () => {
  const [result] = selectEntries([], { legislacion: [], anuncio: [], 'casos-ia': [
    { ...valid, fecha: undefined, fechaCreacion: newer },
  ] });
  assert.equal(result.fecha, newer);
  assert.equal(result.registroNuevo, newer);
  assert.equal(result.fechaDeRegistro, true);
});

test('a failed consolidated run does not look like an incomplete but successful one', () => {
  const run = { id: 'cron', tipo: 'agente_parcial' };
  assert.equal(consolidatedRunState({ ...run, descripcion: 'Corrida consolidada con fallos. Resultados: dato no disponible.' }), 'failed');
  assert.equal(consolidatedRunState({ ...run, descripcion: 'Corrida consolidada con cobertura incompleta.' }), 'partial');
  assert.equal(consolidatedRunState({ ...run, tipo: 'agente_ejecutado' }), 'completed');
});

test('source-verified homepage notes are sorted without updating the automated register date', async () => {
  const { notasEditoriales } = await import('../app/(portada)/novedades-editoriales.ts');
  const entries = selectEntries([], { legislacion: [], anuncio: [], 'casos-ia': [] }, notasEditoriales);
  assert.deepEqual(entries.map(e => e.registro.id), ['ine-cg-2026-12-17-punto-21','diputados-art73-sil-5236152','permanente-ia-electoral-sil-5236191','sjf-2033106-2033107','jalisco-lpl-783-2026','senado-gaceta-165643','senado-inventario-ia-sil-5223276']);
  assert.equal(entries[0].notaEditorial.fichaCaso, 'sup-rap-214-2026');
  assert.equal(entries[3].notaEditorial.es.etiqueta, 'Tesis aisladas · 2033106 y 2033107');
  assert.ok(entries.every(e => !e.registroNuevo && e.fuente.startsWith('https://')));
});

test('the verified referral replaces the stale home card without duplicating the bill', async () => {
  const { notasEditoriales } = await import('../app/(portada)/novedades-editoriales.ts');
  const catalog = [{ id:'sil-senado-5233098', titulo:'Ley General', fecha:'2026-12-10',
    urlGaceta:'https://www.senado.gob.mx/66/gaceta_del_senado/documento/165643' }];
  const entries = selectEntries([], { legislacion: catalog, anuncio: [], 'casos-ia': [] }, notasEditoriales);
  assert.equal(entries.filter(e => e.registro.id === 'sil-senado-5233098').length, 0);
  const bill = entries.filter(e => e.registro.id === 'senado-gaceta-165643');
  assert.equal(bill.length, 1);
  assert.equal(bill[0].notaEditorial.es.estado, 'Turnada a comisiones');
});
