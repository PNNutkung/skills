// ADR 0046: sweepOver 'given' of runMutation: the sweep covers every usable test file that was given, also one that no import links to the mutated file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADD, SUB, WEAK_BODY, covOpts, covRepo, importing, logged, mutantRuns } from './fixtures/coverage.mjs';
import { fakeClock, manyOpts, manyRepo, tableRunner } from './fixtures/rounds.mjs';
import { runMutation } from './engine.mjs';

delete process.env.MUTATION_COVER_DIR; // the gate of this repo sets it for this file; the fixtures below ask for the one of their own run
const WEAK = 'test/weak.test.mjs', LOOSE = 'test/loose.test.mjs', BAD = 'test/bad.test.mjs';
const weak = importing('weak', WEAK_BODY);
// starts src/cli.mjs with an empty environment (no coverage) and names the mutated file nowhere, so neither coverage nor the import rule leads to it
const loose = body => logged('loose', `const cli = (...args) => Number(execFileSync('env', ['-i', process.execPath, fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), ...args.map(String)], { encoding: 'utf8' }));
${body}`);
const looseRuns = fx => mutantRuns(fx.log).filter(r => r.test === 'loose').length;
const looseRepo = t => covRepo(t, { [WEAK]: weak, [LOOSE]: loose("assert.equal(cli('add', 2, 1), 3);") });

// AllGiven / happy
test('should kill a survivor when only a given test that no import links finds it', async t => {
  const fx = looseRepo(t);
  const r = await runMutation(covOpts(fx, [ADD, SUB], [WEAK, LOOSE], { sweepOver: 'given' }));
  assert.deepEqual(r.mutants.map(m => [m.line, m.result, m.by]), [[ADD, 'killed', LOOSE], [SUB, 'survived', undefined]]);
  assert.deepEqual(r.mutants[1].tried, [LOOSE, WEAK]);
  assert.deepEqual(r.sweep, { tests: 1, survivors: 2, found: 1 });
});

// AllGiven / edge
test('should sweep only over the linked test files when sweepOver is linked or not given', async t => {
  const fx = looseRepo(t);
  for (const more of [{}, { sweepOver: 'linked' }]) {
    const r = await runMutation(covOpts(fx, ADD, [WEAK, LOOSE], more));
    assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [WEAK]]], JSON.stringify(more));
    assert.equal('sweep' in r, false);
  }
  assert.equal(looseRuns(fx), 0);
});

// AllGiven / fail
test('should leave a given test out of the sweep when it fails with no mutant', async t => {
  const fx = covRepo(t, { [WEAK]: weak, [BAD]: loose('assert.fail("always");') });
  const r = await runMutation(covOpts(fx, ADD, [WEAK, BAD], { sweepOver: 'given' }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [WEAK]]]);
  assert.deepEqual(r.tests, { run: [WEAK], notUsable: [BAD] });
  assert.equal(looseRuns(fx), 0);
});

// NotDecided / edge
test('should count each usable given test file in the reason when the time ends in a sweep over all of them', async t => {
  const linked = ['test/a.test.mjs'], extra = ['test/x.test.mjs', 'test/y.test.mjs', 'test/z.test.mjs'], fx = manyRepo(t, { lines: 1, linked, loose: extra });
  const runner = tableRunner(fx, fakeClock(t), { ran: file => file === linked[0], cost: c => (c.kind === 'sweep' ? 50 : 1) });
  const r = await runMutation(manyOpts(fx, runner, [...linked, ...extra], { sweepOver: 'given', budget: 10 }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.reason, m.tried]), [['skipped', 'survived 1 of 4 test files, then the time ended', linked]]);
});
