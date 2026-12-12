import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ambitoAnuncio, periodoPresentacion, seguimientoAnuncio, unidadesAnuncio } from './anuncios-flujo.ts';

const corte = Date.parse('2026-12-11T23:00:00Z');
const row = (patch = {}) => ({ id: 'example', status: 'prometido', fechaAnuncio: '2026-01-01', dependencia: 'Secretaría de Economía', ...patch });

test('silence, elapsed dates, reported delays and abandonment stay separate', () => {
  assert.equal(seguimientoAnuncio(row(), corte), 'sin_novedades');
  assert.equal(seguimientoAnuncio(row({ fechaPrometida:'2026-05-01' }), corte), 'plazo');
  assert.equal(seguimientoAnuncio(row({ fechaPrometida:'2027-05-01' }), corte), 'abierto');
  assert.equal(seguimientoAnuncio(row({ status:'incumplido' }), corte), 'plazo');
  assert.equal(seguimientoAnuncio(row({ status:'incumplido',id:'zSmTpbbyDUtKxc3bhT3a' }), corte), 'retrasado');
  assert.equal(seguimientoAnuncio(row({ status:'abandonado' }), corte), 'abandonado');
  assert.equal(seguimientoAnuncio(row({ status:'operando' }), corte), 'realizado');
  assert.equal(seguimientoAnuncio(row({ status:'archivado' }), corte), 'sin_clasificar');
});

test('a source update, not an editorial revisit, renews follow-up', () => {
  const fuenteOriginal = 'https://example.com/announcement';
  const fresh = { fecha:'2026-11-01',fuente: 'https://example.com/update' };
  assert.equal(seguimientoAnuncio(row({ fuenteOriginal, actualizaciones:[fresh] }), corte), 'abierto');
  assert.equal(seguimientoAnuncio(row({ fuenteOriginal, actualizaciones:[{...fresh, fuente: fuenteOriginal+'/'}] }), corte), 'sin_novedades');
  assert.equal(seguimientoAnuncio(row({ fuenteOriginal, actualizaciones:[{...fresh, tipo: 'notaCorreccion'}] }), corte), 'sin_novedades');
});

test('scope follows the responsible institution, not the venue', () => {
  assert.equal(ambitoAnuncio(row({ titulo:'Obra en Hidalgo' })), 'federal');
  assert.equal(ambitoAnuncio(row({ dependencia:'Gobierno del Estado de Nuevo León' })), 'local');
  assert.equal(ambitoAnuncio(row({ dependencia:'Secretaría de Salud / Gobierno del Estado de Puebla' })), 'mixto');
  assert.equal(ambitoAnuncio(row({ dependencia:'UNAM' })), 'nacional');
  assert.equal(ambitoAnuncio(row({ dependencia:'No indicado' })), 'sin_clasificar');
});

test('project view counts a shared project once without erasing its delayed milestone', () => {
  const input = [
    row({ id:'main', status:'en_desarrollo', proyectoId:'P', rolProyecto:'canonico', fechaAnuncio:'2026-12-01' }),
    row({ id:'zf8eBld3saGhqP1VbSXR', status:'incumplido', proyectoId:'P', rolProyecto:'compromiso' }),
    row({ id:'other', status:'concluido' }),
  ];
  assert.equal(unidadesAnuncio(input,corte,false).length,3);
  assert.deepEqual(unidadesAnuncio(input,corte,true).map(x=>[x.ids,x.seguimiento]), [
    [['main','zf8eBld3saGhqP1VbSXR'],'retrasado'],[['other'],'realizado']
  ]);
});

test('presentation date is the earliest recorded announcement, not deadline or later milestone', () => {
  const input = [
    row({ id:'primary', proyectoId:'data', rolProyecto:'canonico', fechaAnuncio:'2026-04-05', fechaPrometida:'2026-12-01' }),
    row({ id:'first', proyectoId:'data', fechaAnuncio:'2025-12-31T23:00:00-08:00' }),
    row({ id:'invalid-day', proyectoId:'data', fechaAnuncio:'2025-02-30' }),
    row({ id:'undated', fechaAnuncio:null, fechaPrometida:'2026-01-01' }),
  ];
  const grouped = unidadesAnuncio(input,corte,true);
  assert.deepEqual(grouped.map(a=>a.presentacion), ['2025-12-31',null]);
  assert.deepEqual(unidadesAnuncio(input,corte,false).map(a=>a.presentacion), ['2026-04-05','2025-12-31',null,null]);
  assert.deepEqual(grouped.map(a=>periodoPresentacion(a.presentacion,'anio')), ['2025','sin-fecha']);
  assert.deepEqual(grouped.map(a=>periodoPresentacion(a.presentacion,'trimestre')), ['2025-4','sin-fecha']);
  assert.equal(periodoPresentacion('2026-03-31','trimestre'),'2026-1');
  assert.equal(periodoPresentacion('2026-04-01','trimestre'),'2026-2');
});
