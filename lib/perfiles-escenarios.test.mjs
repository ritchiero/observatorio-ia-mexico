import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scenarios } from '../app/legislacion/perfiles/escenarios.ts';

test('each scenario compares at least two sourced measures in both languages', () => {
  assert.equal(new Set(scenarios.map(s => s.id)).size, scenarios.length);
  for (const scenario of scenarios) {
    assert.ok(scenario.measures.length >= 2);
    for (const value of [scenario.tab, scenario.question, scenario.takeaway]) {
      assert.equal(value.length, 2);
      assert.ok(value.every(text => text.trim().length > 0));
    }
    assert.equal(new Set(scenario.measures.map(m => m.code)).size, scenario.measures.length);
    for (const m of scenario.measures) {
      for (const key of ['instrument','status','action','appliesTo','boundary','basis']) {
        assert.equal(m[key].length, 2);
        assert.ok(m[key].every(text => text.trim().length > 0));
      }
      assert.equal(new URL(m.href).protocol, 'https:');
      assert.notEqual(m.status[0], m.status[1]);
    }
  }
});

test('Mexican proposal is never presented as enacted law and distinct deepfake duties stay separate', () => {
  assert.ok(scenarios.flatMap(s => s.measures).filter(m => m.code === 'MX').every(m => m.kind === 'proposal'));
  const deepfakes = scenarios.find(s => s.id === 'deepfakes');
  assert.match(deepfakes.measures.find(m => m.code === 'US').boundary[0], /48 horas/);
  assert.match(deepfakes.measures.find(m => m.code === 'UE').boundary[0], /No es una orden de retiro/);
});
