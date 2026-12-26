// ADR 0046 A6: a test run that a signal stopped is no result. SIGTERM goes to tdd.mjs while a test runs (the commands run in its process): each gate says so and leaves the
// gate files, the head-run file and the caches as they were. The runner's own process: tdd.select.stopped-runner.test.mjs. Run: node --test tdd.select.stopped.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { stoppedFinal, stoppedGreen, stoppedPlan, stoppedRed, stoppedVerify, redThenStop } from './fixtures/select-stop.mjs';
import { put } from './fixtures/test-fixture.mjs';
import { DIRECT_RUNNER, F_TEST, IMPORTS, assertStopped, cannedZt, engineSpy, gatesOf, holdTest, pins, ready, splitFx, stopDuring } from './fixtures/select.mjs';

/** [the result, the command, the gate files before, the gate files after] of a stopped command: it said so, and the files are the same */
function isStopped([r, cmd, before, after]) {
  assertStopped(r, cmd, before, after);
  assert.notDeepEqual(before, {}, 'there was a gate file to lose');
}

describe('a signal to tdd.mjs while a test runs', () => {
  // Stopped / fail
  it('should keep the preflight result and print no Workflow args when plan is stopped', async t => isStopped(await stoppedPlan(t, 'tool')));

  // Stopped / fail
  it('should keep the RED gate of before when red is stopped', async t => isStopped(await stoppedRed(t, 'tool')));

  // Stopped / fail
  it('should keep the GREEN gate, its cache and the head-run file of before when green is stopped', async t => isStopped(await stoppedGreen(t, 'tool')));

  // Stopped / fail
  it('should keep the final gate and its cache of before when final is stopped', async t => isStopped(await stoppedFinal(t, 'tool')));

  // Stopped / fail
  it('should keep the verify result of before when verify is stopped', async t => isStopped(await stoppedVerify(t, 'tool')));

  // Stopped / happy
  it('should write the normal RED gate when red runs again after the stop', async t => {
    const fx = await redThenStop(t);
    assert.deepEqual(gatesOf(fx), {}, 'the stopped run left no gate file at all');
    assert.match((await fx.tdd('red', ['--group', 'a'])).out, /^RED a ok=true/);
    assert.equal(fx.gate('a.red.json').tests[0].verdict, 'fails');
  });

  // Stopped / edge
  it('should still say that it was stopped when the test ignores the signal and must be killed', async t => {
    const fx = splitFx(t, ['tests/test_deaf.sh'], { plan: { cmd: 'sh {file}' } });
    await fx.planOk();
    put(fx.repo, { 'tests/test_deaf.sh': `trap '' TERM\n${holdTest('exit 1')}` });
    const before = gatesOf(fx), r = await stopDuring(t, fx, 'tool', 'red', ['--group', 'a']);
    assertStopped(r, 'red', before, gatesOf(fx));
    assert.equal(r.err.match(/stopped by a signal/g).length, 1, r.err);
  });

  // Stopped / edge
  it('should write the RED gate as today when a test ends itself with a signal', async t => {
    const fx = splitFx(t, ['tests/test_self.sh'], { plan: { cmd: 'sh {file}' } });
    await fx.planOk();
    put(fx.repo, { 'tests/test_self.sh': '# test_ac1_happy\nkill -TERM $$\n' });
    fx.runner = DIRECT_RUNNER; // the stub gives its process to the test (exec), and where sh is bash (macOS) the signal would end the runner itself
    const r = await fx.go('red', ['--group', 'a']);
    assert.equal(r.status, 0, r.err);
    assert.doesNotMatch(r.err, /stopped by a signal/);
    assert.equal(fx.gate('a.red.json').tests.length, 1);
  });
});

describe('a stop that a probe or the engine reports', () => {
  /** green once for real, then again with this canned probe */
  async function secondGreen(t, script, out) {
    const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n');
    assert.match((await fx.go('green', ['--group', 'a', '--reuse'])).out, /^GREEN a ok=true/);
    const before = gatesOf(fx), zt = cannedZt(fx, { [script]: { out, code: 1 } }), r = fx.cli('green', ['--group', 'a'], { ...fx.env, ...zt.env });
    return { r: { ...r, code: r.status }, before, after: gatesOf(fx) };
  }

  // Stopped / fail
  it('should keep the GREEN gate of before when mutate.mjs says that it was interrupted', async t => {
    const { r, before, after } = await secondGreen(t, 'mutate.mjs', { backend: 'stub', available: 1, mutants: [], interrupted: true, score: {}, summary: 'canned' });
    assertStopped(r, 'green', before, after);
  });

  // Stopped / fail
  it('should keep the GREEN gate of before when testprobe.mjs says that a run was stopped', async t => {
    const tests = [{ file: F_TEST, verdict: 'stopped', head: { exit: null, sec: 0 }, base: { exit: 1, sec: 0 }, flake: { runs: 0, exits: [], nondeterministic: false } }];
    const { r, before, after } = await secondGreen(t, 'testprobe.mjs', { backend: 'stub', tests, stopped: true, summary: 'canned' });
    assertStopped(r, 'green', before, after);
  });

  /** final once for real, then again with an engine that says it was interrupted */
  async function interruptedFinal(t, env) {
    const fx = await ready(splitFx(t, [F_TEST], { env }), { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n');
    assert.match((await fx.go('final')).out, /^FINAL ok=true/m);
    const before = gatesOf(fx), r = fx.cli('final', ['--again'], { ...fx.env, ...engineSpy(fx, { interrupted: true }).env });
    assertStopped({ ...r, code: r.status }, 'final', before, gatesOf(fx));
  }

  // Stopped / edge
  it('should keep the final gate and its saved mutants when only the mutation run was interrupted', async t => interruptedFinal(t, {}));

  // Stopped / edge
  it('should keep the final gate and its saved mutants when the mutation run was interrupted in the imports mode', async t => interruptedFinal(t, IMPORTS));
});
