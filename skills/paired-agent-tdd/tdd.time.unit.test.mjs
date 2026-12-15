// retro P3: the parts of the final gate's time check that need no run: the module not installed, a gate cache hit, nothing to time.
// Run: node --test tdd.time.unit.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { finalTimes, optionalModule } from './tdd.mjs';

// P3: a gate added to a shared e2e fixture pushed one test file to 35.1 s against the 30 s CI cap, and only CI found it
describe('the per-file time cap at the final gate, without a run', () => {
  // P3 / edge
  it('should say the time was not checked when rules/checks/test-time.mjs is not installed beside the skill', async () => {
    assert.equal(await optionalModule(new URL('./no-such-module.mjs', import.meta.url).href), null);
    const r = await finalTimes({ env: {} }, 'snap', ['tests/a.sh'], null, null);
    assert.deepEqual(r, { errors: [], notes: ['test time: not checked (rules/checks/test-time.mjs is not installed beside this skill)'], files: [] });
  });

  // P3 / edge
  it('should judge the stored times against the caps of today and run nothing when a gate cache hit holds them', async () => {
    const hit = { testTime: { files: [{ file: 'tests/a.sh', ms: 3500 }] } };
    const r = await finalTimes({ env: { CHECKS_TEST_FILE_SECONDS_MAX: '3' } }, 'snap', ['tests/a.sh'], hit);
    assert.deepEqual([r.files, r.errors.length], [[{ file: 'tests/a.sh', ms: 3500 }], 1]);
    assert.match(r.errors[0], /tests\/a\.sh took 3\.5 s, over the CI per-file cap of 3 s/);
  });

  // P3 / edge
  it('should run nothing when the plan has no test file, both caps are off, or an old cache hit holds no times', async () => {
    const none = { errors: [], notes: [], files: [] };
    assert.deepEqual(await finalTimes({ env: {} }, 'snap', [], {}), none);
    assert.deepEqual(await finalTimes({ env: { CHECKS_TEST_FILE_SECONDS_MAX: 'unlimited', CHECKS_TEST_FILE_WARN_SECONDS_MAX: 'unlimited' } }, 'snap', ['tests/a.sh'], undefined), none);
  });
});
