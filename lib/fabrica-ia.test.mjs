import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fabricaAnuncioId, fabricaProjects, fabricaSources, fabricaProject, fabricaPath, fabricaDate, stages } from '../data/fabrica-ia.ts';

test('project ledger has stable unique IDs, official evidence, bilingual details and precise dates', () => {
  assert.equal(new Set(fabricaProjects.map(p => p.slug)).size, fabricaProjects.length);
  assert.ok(fabricaProjects.length >= 7);
  for (const p of fabricaProjects) {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(stages[p.stage]);
    assert.match(p.reviewedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(p.milestones.length);
    for (const key of ['title','sector','institution','team','summary','technology','boundary','evidence','monitor']) {
      assert.ok(p[key].es.trim() && p[key].en.trim(), key);
    }
    for (const evidence of [...p.milestones,...p.metrics]) {
      const source = fabricaSources[evidence.source];
      assert.ok(source);
      assert.match(new URL(source.url).hostname, /(?:^|\.)gob\.mx$/);
      if (source.fecha) assert.ok(source.fecha <= p.reviewedAt);
    }
    for (const metric of p.metrics) assert.ok(metric.scope.es && metric.scope.en && metric.value.es && metric.label.en);
  }
});

test('reported operation is distinct from verified functionality or decision-making', () => {
  assert.equal(fabricaProject('ventanilla-24-7').stage, 'operacion-reportada');
  assert.equal(fabricaProject('kuul').stage, 'operacion-reportada');
  assert.equal(fabricaProject('semaforo-aduanal').stage, 'operacion-reportada');
  assert.equal(fabricaProject('impi-patentes').stage, 'desarrollo-reportado');
  assert.match(fabricaProject('impi-patentes').boundary.es, /no otorga patentes/);
  assert.match(fabricaProject('saberes-mx').team.es, /Infotec/);
  assert.match(fabricaProject('saberes-mx').boundary.es, /no acredita un lanzamiento/);
  assert.match(fabricaProject('ventanilla-24-7').metrics[0].scope.es, /no equivale a usuarios únicos/);
});

test('canonical project routes resolve in both editions and retain stable parent announcement', () => {
  assert.equal(fabricaAnuncioId,'Aoq8rFjRaXu9VNcvBjtC');
  for (const p of fabricaProjects) {
    assert.equal(fabricaPath('es',p.slug), '/fabrica-ia/' + p.slug);
    assert.equal(fabricaPath('en',p.slug), '/en/fabrica-ia/' + p.slug);
    assert.equal(fabricaProject(p.slug), p);
  }
  assert.equal(fabricaProject('not-a-project'),undefined);
  assert.match(fabricaDate('2026-12-23','en'), /23/);
  for (const path of ['app/fabrica-ia/[slug]/page.tsx','app/en/fabrica-ia/[slug]/page.tsx']) {
    const source = readFileSync(new URL('../' + path, import.meta.url),'utf8');
    assert.match(source,/dynamicParams = false/);
    assert.match(source,/generateStaticParams/);
    assert.match(source,/notFound\(\)/);
  }
});
