import assert from 'node:assert/strict';
import test from 'node:test';
import { runConsolidatedAgents } from './run-consolidated-cron.ts';

test('a 2xx response is not proof of a completed or complete review', async (t) => {
  const responses = [
    () => new Response('<html>Not JSON</html>'),
    () => Response.json({ success: true, coberturaLimitada: true }),
    () => Response.json({ success: true }),
    () => Response.json({ success: true, partial: true }),
  ];
  t.mock.method(globalThis, 'fetch', () => Promise.resolve(responses.shift()()));
  const r = await runConsolidatedAgents('https://example.invalid', 'test-only');
  assert.equal(r.ok, false);
  assert.equal(r.partial, true);
  assert.deepEqual(r.resultados.map(x => x.estado), ['fallo', 'cobertura_limitada', 'completo', 'parcial']);
});

test('the deadline stays armed until JSON parsing is done and is cleared on failure', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', async (_, {signal}) => ({
    ok: true, status: 200,
    json: () => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), {once: true})),
  }));
  const pending = runConsolidatedAgents('https://example.invalid', 'test-only');
  await Promise.resolve();
  t.mock.timers.tick(295_000);
  const r = await pending;
  assert.equal(r.ok, false);
  assert.ok(r.resultados.every(x => x.estado === 'fallo' && x.error === 'timeout'));
});
