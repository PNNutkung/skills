// ADR 0046 A6: as tdd.select.stopped.test.mjs, but the signal goes to the process of the runner (PTDD_INPROCESS_RUNNER_ENABLED=false), so tdd.mjs itself lives on and must
// see that the run was stopped. Run: node --test tdd.select.stopped-runner.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { put } from './fixtures/test-fixture.mjs';
import { assertStopped, gatesOf, holdTest, splitFx, stopDuring } from './fixtures/select.mjs';
import { stoppedFinal, stoppedGreen, stoppedPlan, stoppedRed, stoppedVerify } from './fixtures/select-stop.mjs';

/** [the result, the command, the gate files before, the gate files after] of a stopped command: it said so, and the files are the same */
function isStopped([r, cmd, before, after]) {
  assertStopped(r, cmd, before, after);
  assert.notDeepEqual(before, {}, 'there was a gate file to lose');
}

describe('a signal to the runner process while a test runs', () => {
  // Stopped / fail
  it('should keep the preflight result and print no Workflow args when the runner of plan is stopped', async t => isStopped(await stoppedPlan(t, 'runner')));

  // Stopped / fail
  it('should keep the RED gate of before when the runner of red is stopped', async t => isStopped(await stoppedRed(t, 'runner')));

  // Stopped / fail
  it('should keep the GREEN gate, its cache and the head-run file of before when a runner of green is stopped', async t => isStopped(await stoppedGreen(t, 'runner')));

  // Stopped / fail
  it('should keep the final gate and its cache of before when a runner of final is stopped', async t => isStopped(await stoppedFinal(t, 'runner')));

  // Stopped / fail
  it('should keep the verify result of before when a runner of verify is stopped', async t => isStopped(await stoppedVerify(t, 'runner')));

  // Stopped / edge
  it('should start no further test file when one runner is stopped and others wait for their turn', async t => {
    const files = ['tests/test_one.sh', 'tests/test_two.sh'], fx = splitFx(t, files, { plan: { cmd: 'sh {file}', jobs: 1 } }), later = join(fx.dir, 'later');
    await fx.planOk();
    put(fx.repo, { [files[0]]: holdTest('exit 1'), [files[1]]: `# test_ac1_happy\n: > '${later}'\nexit 1\n` });
    const before = gatesOf(fx), r = await stopDuring(t, fx, 'runner', 'red', ['--group', 'a']);
    assertStopped(r, 'red', before, gatesOf(fx));
    assert.equal(existsSync(later), false, 'the second file never ran');
  });
});
