// ADR 0046 A6: as tdd.select.stopped.test.mjs, but the signal goes to the process of the runner (PTDD_INPROCESS_RUNNER_ENABLED=false), so tdd.mjs itself lives on and must
// see that the run was stopped. Run: node --test tdd.select.stopped-runner.test.mjs
import { describe, it } from 'node:test';
import { stoppedFinal, stoppedGreen, stoppedPlan, stoppedRed, stoppedVerify } from './fixtures/select-stop.mjs';

describe('a signal to the runner process while a test runs', () => {
  // Stopped / fail
  it('should keep the preflight result and print no Workflow args when the runner of plan is stopped', async t => stoppedPlan(t, 'runner'));

  // Stopped / fail
  it('should keep the RED gate of before when the runner of red is stopped', async t => stoppedRed(t, 'runner'));

  // Stopped / fail
  it('should keep the GREEN gate, its cache and the head-run file of before when a runner of green is stopped', async t => stoppedGreen(t, 'runner'));

  // Stopped / fail
  it('should keep the final gate and its cache of before when a runner of final is stopped', async t => stoppedFinal(t, 'runner'));

  // Stopped / fail
  it('should keep the verify result of before when a runner of verify is stopped', async t => stoppedVerify(t, 'runner'));
});
