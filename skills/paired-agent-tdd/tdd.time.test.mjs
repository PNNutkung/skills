// retro P3: the final gate times each of the plan's test files once, after its mutation run, against the CI per-file cap (rules/checks/test-time.mjs).
// tdd.mjs runs in-process through the shared fixture (test-fixture.mjs). Run: node --test tdd.time.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { planned, put, TEST_ALPHA, TEST_BETA } from './fixtures/test-fixture.mjs';

const SLOW_ALPHA = `sleep 1.2\n${TEST_ALPHA}`;
const change = fx => put(fx.repo, { 'tests/test_alpha.sh': SLOW_ALPHA, 'src/alpha.txt': 'new\n', 'tests/test_beta.sh': TEST_BETA, 'src/beta.txt': 'beta\n' });

// P3: a gate added to a shared e2e fixture pushed one test file to 35.1 s against the 30 s CI cap, and only CI found it
describe('the per-file time cap at the final gate', () => {
  // P3 / fail
  it('should fail the final gate naming the file when a plan test file takes longer than CHECKS_TEST_FILE_SECONDS_MAX', async t => {
    const fx = await planned(t);
    change(fx);
    const r = await fx.tdd('final', [], { CHECKS_TEST_FILE_SECONDS_MAX: '1', CHECKS_TEST_FILE_WARN_SECONDS_MAX: '' });
    assert.match(r.out, /^FINAL ok=false/m, r.out + r.err);
    assert.match(r.out, /test time: tests\/test_alpha\.sh took [\d.]+ s, over the CI per-file cap of 1 s/);
    assert.deepEqual(fx.gate('final.json').testTime.files.map(f => f.file), ['tests/test_alpha.sh', 'tests/test_beta.sh']);
  });

  // P3 / edge
  it('should pass the final gate with a note when a plan test file is over the warn level only', async t => {
    const fx = await planned(t);
    change(fx);
    const r = await fx.tdd('final', [], { CHECKS_TEST_FILE_SECONDS_MAX: 'unlimited', CHECKS_TEST_FILE_WARN_SECONDS_MAX: '1' });
    assert.match(r.out, /^FINAL ok=true/m, r.out + r.err);
    assert.match(r.out, /test time: tests\/test_alpha\.sh took [\d.]+ s, over the warn level of 1 s/);
  });

  // P3 / edge
  it('should stop with exit 2 naming the fix when CHECKS_TEST_FILE_SECONDS_MAX is not a number', async t => {
    const fx = await planned(t);
    change(fx);
    const r = await fx.tdd('final', [], { CHECKS_TEST_FILE_SECONDS_MAX: 'soon' });
    assert.equal(r.status, 2);
    assert.match(r.err, /CHECKS_TEST_FILE_SECONDS_MAX=soon is not valid/);
  });
});
