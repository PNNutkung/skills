// ADR 0042 Limit: how long a test may run against a mutant. The runner is wrapped, so each test reads the limit that the engine gave to each command.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADD, covOpts, covRepo, importing, runDirect, spawning } from './fixtures/coverage.mjs';
import { HANG_MIN_SEC, hangSeconds, runMutation } from './engine.mjs';

const A = 'test/a.test.mjs', WEAK = 'test/weak.test.mjs';
// `a - b` never reaches the end of this loop; `a + b` does at once
const LOOP = 'export function add(a, b) {\n  const r = a + b;\n  for (;;) if (r > 0) return r;\n}\nexport const sub = add, area = add;\n';
const strong = importing('a', 'assert.equal(add(2, 1), 3);');
/** a runner that keeps the limit of each command: first = the first run, mutant = a run against a mutant, plain = the run of a killing test with no mutant and no coverage */
function watch() {
  const limits = { first: [], mutant: [], plain: [] };
  const kind = o => (o.cmd.at(-1).includes('ZT-MUTANT') ? 'mutant' : o.env.some(e => e.startsWith('NODE_V8_COVERAGE=')) ? 'first' : 'plain');
  return { limits, inproc: o => { limits[kind(o)].push(o.timeout); return runDirect(o); } };
}

// Limit / happy
test('should give 5 times the normal time plus 10 seconds when that lies between 30 seconds and the timeout', () => {
  assert.equal(hangSeconds(10, 120), 60);
  assert.equal(hangSeconds(4.1, 120), 31);
  assert.equal(hangSeconds(21.9, 120), 120);
  assert.equal(hangSeconds(30, 600), 160);
});

// Limit / edge
test('should stay between 30 seconds and the timeout when the test is very fast, very slow or not timed', () => {
  assert.equal(hangSeconds(0, 120), HANG_MIN_SEC);
  assert.equal(hangSeconds(4, 120), HANG_MIN_SEC);
  assert.equal(hangSeconds(100, 120), 120);
  assert.equal(hangSeconds(0.1, 7), 7);
  assert.equal(hangSeconds(undefined, 120), 120);
});

// Limit / happy
test('should limit only the runs against a mutant when hangLimit is baseline', async t => {
  const fx = covRepo(t, { [A]: strong }), { limits, inproc } = watch();
  const r = await runMutation(covOpts(fx, ADD, [A], { inproc, timeout: 120, hangLimit: 'baseline' }));
  assert.deepEqual(r.mutants.map(m => m.result), ['killed']);
  assert.deepEqual(limits, { first: [120], mutant: [HANG_MIN_SEC], plain: [HANG_MIN_SEC] });
});

// Limit / edge
test('should keep the full timeout for each run when hangLimit is fixed or not given', async t => {
  const fx = covRepo(t, { [A]: strong });
  for (const more of [{ hangLimit: 'fixed' }, {}]) {
    const { limits, inproc } = watch();
    await runMutation(covOpts(fx, ADD, [A], { inproc, timeout: 120, ...more }));
    assert.deepEqual(limits, { first: [120], mutant: [120], plain: [120] });
  }
});

// Limit / fail
test('should count a mutant as timeout and name the test when the test hangs', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(1, 2), 3);') }, { source: LOOP });
  const r = await runMutation(covOpts(fx, ADD, [A], { timeout: 3, hangLimit: 'baseline' }));
  assert.deepEqual(r.mutants.map(m => [m.line, m.result, m.by, m.exit, m.limit]), [[ADD, 'timeout', A, 124, 3]]);
  assert.equal(r.pass, true);
});

// Limit / edge
test('should count a survivor as timeout when it hangs a test in the sweep', async t => {
  const fx = covRepo(t, { [WEAK]: importing('weak', 'assert.equal(add(2, 0), 2);'), [A]: spawning('a', "assert.equal(cli('add', 1, 2), 3);", { bare: true }) }, { source: LOOP });
  const r = await runMutation(covOpts(fx, ADD, [WEAK, A], { timeout: 3, hangLimit: 'baseline' }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.by]), [['timeout', A]]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 1, found: 1 });
});
