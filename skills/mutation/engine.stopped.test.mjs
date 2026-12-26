// ADR 0046: a test run whose runner a signal ended decides nothing in runMutation, also when the runner is a process of its own. The runner is a sh script that
// runs the command, and ends itself by a signal at the run that the test names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, SUB, WEAK_BODY, covOpts, covRepo, importing, unrelated } from './fixtures/coverage.mjs';
import { fakeClock, manyOpts, manyRepo, tableRunner } from './fixtures/rounds.mjs';
import { runMutation } from './engine.mjs';

delete process.env.MUTATION_COVER_DIR; // the gate of this repo sets it for this file; the fixtures below ask for the one of their own run
const A = 'test/a.test.mjs', IDLE = 'test/idle.test.mjs';
/** `at`: the number of the run that `end` (sh code) ends, from 1 */
function endingRunner(fx, at, end) {
  const runner = join(fx.dir, `runner-${at}`);
  writeFileSync(runner, `#!/bin/sh
echo run >> "$0.log"
[ "$(wc -l < "$0.log")" -eq ${at} ] && { ${end}; }
while [ "$1" != -- ]; do case "$1" in --cwd) cd "$2";; --env) export "$2";; esac; shift 2; done
shift
exec "$@"
`);
  chmodSync(runner, 0o755);
  return { runner, inproc: undefined, jobs: 1 };
}
const TERM = 'kill -TERM $$';
const run = (fx, lines, tests, at, end) => runMutation(covOpts(fx, lines, tests, endingRunner(fx, at, end)));
const pinned = importing('a', 'assert.equal(add(2, 1), 3); assert.equal(sub(2, 1), 1);');

// Stopped / happy
test('should decide nothing and say interrupted when a signal ends the runner in the first run', async t => {
  const r = await run(covRepo(t, { [A]: pinned }), [ADD, SUB], [A], 1, TERM);
  assert.deepEqual([r.interrupted, r.pass, r.mutants.map(m => m.result)], [true, false, ['skipped', 'skipped']]);
});

// Stopped / fail
test('should count no kill and no timeout when a signal ends the runner of a mutant', async t => {
  const r = await run(covRepo(t, { [A]: pinned }), [ADD, SUB], [A], 2, TERM);
  assert.deepEqual([r.interrupted, r.pass, r.mutants.map(m => m.result)], [true, false, ['skipped', 'skipped']]);
});

// Stopped / fail
test('should not call a mutant survived when a signal ends the runner in the sweep', async t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY), [IDLE]: unrelated('idle') });
  const r = await run(fx, ADD, [A, IDLE], 4, TERM); // two first runs, the mutant, the sweep
  assert.equal(r.interrupted, true);
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['skipped', [A]]]);
});

// Stopped / edge
test('should count a mutant as a timeout when SIGKILL ends its runner', async t => {
  const r = await run(covRepo(t, { [A]: pinned }), ADD, [A], 2, 'kill -KILL $$');
  assert.deepEqual([r.interrupted, r.mutants.map(m => m.result)], [undefined, ['timeout']]);
});

// Stopped / edge
test('should count a kill when the tested program ends itself by a signal', async t => {
  const fx = covRepo(t, { [A]: importing('a', "if (add(2, 1) !== 3) { process.kill(process.pid, 'SIGTERM'); await new Promise(r => setInterval(r, 10_000)); }") });
  const r = await run(fx, ADD, [A], 99, TERM);
  assert.deepEqual([r.interrupted, r.mutants.map(m => m.result)], [undefined, ['killed']]);
});

// Stopped / edge
test('should start no new round when a signal stops a test run', async t => {
  const fx = manyRepo(t, { lines: 4, linked: [A] });
  const runner = tableRunner(fx, fakeClock(t), { stops: c => c.kind === 'mutant' && c.ids[0] === fx.mutants[1].id });
  const r = await runMutation(manyOpts(fx, runner, [A], { budget: 100, rounds: 4 }));
  assert.deepEqual([r.interrupted, r.rounds.used, runner.calls.length], [true, 1, 3]);
  assert.deepEqual(r.mutants.map(m => m.result), fx.mutants.map((_, i) => (i ? 'skipped' : 'survived')));
});
