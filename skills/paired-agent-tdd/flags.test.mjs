// Tests for flags.mjs: a flag means what it says or the run stops. Unset or empty keeps the default; any other value, or an old name, is an error.
import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { FlagError, INPROCESS_RUNNER_FLAG, enabled, inprocessRunner, oneOf, positiveInt } from './flags.mjs';
import * as flags from './flags.mjs'; // ADR 0019: read through the namespace, so a missing export fails its own tests only

test('should read true and false in any case, and use the default when the flag is unset or empty', () => {
  for (const [v, d, want] of [['true', false, true], ['TRUE', false, true], [' False ', true, false], ['false', true, false], [undefined, true, true], ['', false, false]]) {
    assert.equal(enabled({ X_ENABLED: v }, 'X_ENABLED', d), want, `${v} / ${d}`);
  }
});

test('should stop with an error naming the flag when an on/off value is neither true nor false', () => {
  for (const v of ['1', '0', 'yes', 'ture', 'off']) {
    assert.throws(() => enabled({ X_ENABLED: v }, 'X_ENABLED', true), e => e instanceof FlagError && e.message === `X_ENABLED=${v} is not valid: use true or false`, v);
  }
});

test('should stop with an error naming the new flag when an old name is still set', () => {
  assert.throws(() => enabled({ X_GUARD: '1' }, 'X_GUARD_ENABLED', false, { renamedFrom: 'X_GUARD' }), { message: 'X_GUARD was renamed: use X_GUARD_ENABLED=true or X_GUARD_ENABLED=false, and unset X_GUARD' });
  assert.equal(enabled({ X_GUARD: '' }, 'X_GUARD_ENABLED', false, { renamedFrom: 'X_GUARD' }), false, 'an empty old name is unset');
});

test('should read a positive whole number, null for unlimited or unset, and stop on anything else', () => {
  assert.equal(positiveInt({ N_MAX: '12' }, 'N_MAX'), 12);
  assert.equal(positiveInt({}, 'N_MAX'), null);
  assert.equal(positiveInt({ N_MAX: 'unlimited' }, 'N_MAX'), null, 'unlimited says no limit on purpose');
  assert.equal(positiveInt({ N_MAX: 'Unlimited' }, 'N_MAX'), null);
  for (const v of ['0', '-1', '1.5', 'ten', '3x']) assert.throws(() => positiveInt({ N_MAX: v }, 'N_MAX'), { message: `N_MAX=${v} is not valid: use a whole number above 0, or unlimited` }, v);
  assert.throws(() => positiveInt({ N_CAP: '3' }, 'N_MAX', { renamedFrom: 'N_CAP' }), /N_CAP was renamed: use N_MAX=<number> or N_MAX=unlimited/);
});

test('should read one of the listed modes, the default when unset, and stop on anything else', () => {
  assert.equal(oneOf({ M_MODE: 'Docker' }, 'M_MODE', ['auto', 'docker'], 'auto'), 'docker');
  assert.equal(oneOf({}, 'M_MODE', ['auto', 'docker'], 'auto'), 'auto');
  assert.throws(() => oneOf({ M_MODE: 'podman' }, 'M_MODE', ['auto', 'docker'], 'auto'), { message: 'M_MODE=podman is not valid: use one of auto, docker' });
  assert.throws(() => oneOf({ M_FORCE: 'docker' }, 'M_MODE', ['auto', 'docker'], 'auto', { renamedFrom: 'M_FORCE' }), /M_FORCE was renamed: use M_MODE=auto\|docker/);
});

test('should run the direct runner in-process by default and as its own process when PTDD_INPROCESS_RUNNER_ENABLED is false (RunnerFlag)', () => {
  assert.equal(INPROCESS_RUNNER_FLAG, 'PTDD_INPROCESS_RUNNER_ENABLED');
  for (const [v, want] of [[undefined, true], ['', true], ['true', true], ['FALSE', false], ['false', false]]) assert.equal(inprocessRunner({ PTDD_INPROCESS_RUNNER_ENABLED: v }), want, String(v));
});

test('should stop with the fix when PTDD_INPROCESS_RUNNER_ENABLED is neither true nor false (RunnerFlag)', () => {
  assert.throws(() => inprocessRunner({ PTDD_INPROCESS_RUNNER_ENABLED: 'yes' }), e => e instanceof FlagError && e.message === 'PTDD_INPROCESS_RUNNER_ENABLED=yes is not valid: use true or false');
});

// FlagOff / happy
test('should read the DoD tag on by default and off when PTDD_DOD_TAG_ENABLED is false in any case', () => {
  assert.equal(flags.DOD_TAG_FLAG, 'PTDD_DOD_TAG_ENABLED');
  for (const [v, want] of [[undefined, true], ['', true], ['true', true], ['TRUE', true], ['false', false], ['FALSE', false]]) assert.equal(flags.dodTag({ PTDD_DOD_TAG_ENABLED: v }), want, String(v));
  assert.equal(flags.dodTag({}), true);
});

// FlagOff / fail
test('should stop with an error naming the flag and the value when PTDD_DOD_TAG_ENABLED is neither true nor false', () => {
  assert.equal(typeof flags.dodTag, 'function');
  for (const v of ['maybe', '1', 'on']) {
    assert.throws(() => flags.dodTag({ PTDD_DOD_TAG_ENABLED: v }), e => e instanceof FlagError && e.message === `PTDD_DOD_TAG_ENABLED=${v} is not valid: use true or false`, v);
  }
});

// ---------------------------------------------------------------- ADR 0028: the test-quality check of the GREEN and final gates
describe('the test-quality flags', () => {
  // Flags / happy
  // allow: Pin Flags
  it('should keep the check on at a branch target of 100 when the flags are unset or empty', () => {
    assert.deepEqual(flags.TQ_FLAGS, { enabled: 'PTDD_TEST_QUALITY_CHECK_ENABLED', branchMin: 'PTDD_BRANCH_COVERAGE_MIN', condition: 'PTDD_CONDITION_CHECK_ENABLED' });
    assert.deepEqual(flags.testQualityFlags({}), { enabled: true, branchMin: 100, condition: true });
    assert.deepEqual(flags.testQualityFlags({ PTDD_TEST_QUALITY_CHECK_ENABLED: ' ', PTDD_BRANCH_COVERAGE_MIN: '' }), { enabled: true, branchMin: 100, condition: true });
  });

  // Flags / happy
  it('should read false and a whole number from 0 to 100 when the flags are set', () => {
    assert.deepEqual(flags.testQualityFlags({ PTDD_TEST_QUALITY_CHECK_ENABLED: 'FALSE', PTDD_BRANCH_COVERAGE_MIN: '0' }), { enabled: false, branchMin: 0, condition: true });
    assert.deepEqual(flags.testQualityFlags({ PTDD_CONDITION_CHECK_ENABLED: 'False' }), { enabled: true, branchMin: 100, condition: false });
    assert.deepEqual(flags.testQualityFlags({ PTDD_BRANCH_COVERAGE_MIN: '75' }), { enabled: true, branchMin: 75, condition: true });
    assert.deepEqual(flags.testQualityFlags({ PTDD_TEST_QUALITY_CHECK_ENABLED: 'false' }), { enabled: false, branchMin: 100, condition: true });
  });

  // Flags / fail
  // allow: Kill A31
  it('should stop with the fix when PTDD_TEST_QUALITY_CHECK_ENABLED is not true or false', () => {
    for (const v of ['1', 'on']) assert.throws(() => flags.testQualityFlags({ PTDD_TEST_QUALITY_CHECK_ENABLED: v }), { message: `PTDD_TEST_QUALITY_CHECK_ENABLED=${v} is not valid: use true or false` });
  });

  // BranchMin / edge
  // allow: Kill A31
  it('should stop with the fix when PTDD_BRANCH_COVERAGE_MIN is not a whole number from 0 to 100', () => {
    for (const v of ['101', '-1', '9.5', 'max']) assert.throws(() => flags.testQualityFlags({ PTDD_BRANCH_COVERAGE_MIN: v }), { message: `PTDD_BRANCH_COVERAGE_MIN=${v} is not valid: use a whole number from 0 to 100` });
  });
});
