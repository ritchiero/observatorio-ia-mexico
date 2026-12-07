import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSesionSilSenado } from './sil-senado.ts';
import { rastrearGacetas } from './rastreo.ts';

const fixture = `
<td>Cámara de Senadores</td><td>Fecha:&nbsp;</td><td><b>01/12/2026</b></td>
<td><A name='5214604'></A>Iniciativa</td>
<td class='simpletextmayor2'>Que adiciona un artículo 26 Bis a la Ley de Adquisiciones.</td>
<td>Aspectos Relevantes: Regular la contratación de sistemas de inteligencia artificial de alto impacto.</td>
<td>Presentadora/Presentador: Sen. María del Rocío Corona Nakamura (PVEM)</td>
<td>Último Trámite: No se abordó:</td>
<td><A name='5214605'></A>Iniciativa</td>
<td class='simpletextmayor2'>Que reforma el reglamento.</td>
<td>Aspectos Relevantes: Ordenar la documentación administrativa. Para ello revisa prácticas, incluida la inteligencia artificial.</td>
<td>Presentadora/Presentador: Sen. Persona Ejemplo (PAN)</td>
<td>Último Trámite: No se abordó:</td>`;

test('SIL conserva la clave estable y distingue agenda de turno', () => {
  const r = parseSesionSilSenado(fixture);
  assert.equal(r.fecha, '2026-12-01');
  assert.equal(r.asuntos, 2);
  assert.equal(r.hallazgos.length, 1);
  const [h] = r.hallazgos;
  assert.equal(h.silSoloAgenda, true);
  assert.equal(h.turno, '');
  assert.equal(h.proponente, 'María del Rocío Corona Nakamura');
  assert.match(h.url, /5214604$/);
  assert.equal(parseSesionSilSenado(fixture.replace('01/12/2026','31/11/2026')), null);
  assert.equal(parseSesionSilSenado(fixture.replace('Cámara de Senadores','Cámara de Diputados')), null);
});

test('SIL recupera una sesión omitida sin contar el respaldo como cobertura completa', async () => {
  const fetchGaceta = async () => ({status: 200, texto: 'Incapsula incident ID'});
  const fetchSil = async () => ({status: 200, texto: fixture});
  const r = await rastrearGacetas(fetchGaceta, new Date('2026-12-02'), 3, 30, {fetchSil});
  assert.equal(r.senado.sesionesConDatos, 1);
  assert.equal(r.senado.relevantes, 1);
  assert.ok(r.senado.limitaciones.some(x => x.includes('no sustituye')));
  const fuera = await rastrearGacetas(fetchGaceta, new Date('2026-12-10'), 2, 30, {fetchSil});
  assert.equal(fuera.senado.sesionesConDatos, 0);
});
