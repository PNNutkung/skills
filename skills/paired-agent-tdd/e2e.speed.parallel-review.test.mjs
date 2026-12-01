// End to end with the speed flags (ADR 0001): the REAL workflow.js and the REAL tdd.mjs gates in a fixture git repo, SCRIPTED agents that run the gate commands their prompts name.
// The fixture and the run are in test-e2e-speed.mjs; the flag sets are split over the e2e.speed.<mode>.test.mjs files, one test and one run of wall time a file
// (ADR 0007), so node --test runs them side by side.
// The parallel review on alone.
//   node --test e2e.speed.parallel-review.test.mjs        (E2E_REAL=1: the zero-trust-review sandbox instead of the direct runner)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SPEED_ENV, done, only, runWith } from './fixtures/test-e2e-speed.mjs';

test('should run the integration tester and the reviewer at the same time, the reviewer leaving the integration file out, when PTDD_PARALLEL_REVIEW_ENABLED is on alone (pparrev)', async () => {
  const r = await runWith(only(SPEED_ENV.parallelReview));
  done(r);
  const at = e => r.events.indexOf(e);
  assert.ok(at('start reviewer') < at('end integration-tester') && at('start integration-tester') < at('end reviewer'), r.events.join(', '));
  assert.match(r.calls.find(c => c.label === 'reviewer').prompt, /tests\/integration\/test_flow\.sh is being written now/);
});
