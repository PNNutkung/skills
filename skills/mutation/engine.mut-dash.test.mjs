// Review fix (ADR 0011): a source whose path starts with `-` is patched like any other (cp/head/tail must not read the name as an option).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CALC, TEST_CALC, calcOpts, calcRepo } from './fixtures/repo.mjs';
import { runMutation } from './engine.mjs';

test('should kill or survive the mutants of a root file whose name starts with a dash when it is mutated', async t => {
  const fx = calcRepo(t, { source: CALC, testText: TEST_CALC.replace('../src/calc.mjs', '../-x.mjs'), extra: { '-x.mjs': CALC } });
  const r = await runMutation(calcOpts(fx));
  const mine = r.mutants.filter(m => m.file === '-x.mjs');
  assert.ok(mine.length >= 2, JSON.stringify(r.mutants.map(m => [m.file, m.result, m.reason])));
  for (const m of mine) assert.ok(['killed', 'survived'].includes(m.result), `${m.id} ${m.line}: ${m.result} ${m.reason ?? ''}`);
  assert.ok(mine.some(m => m.result === 'killed') && mine.some(m => m.result === 'survived'));
});
